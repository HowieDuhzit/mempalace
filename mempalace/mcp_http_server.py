#!/usr/bin/env python3
"""Minimal Streamable HTTP transport for the MemPalace MCP server."""

from __future__ import annotations

import argparse
import json
import logging
import os
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from .mcp_server import handle_request


logger = logging.getLogger("mempalace_mcp_http")


def _allowed_origins() -> set[str]:
    raw = os.environ.get("MEMPALACE_ALLOWED_ORIGINS", "")
    return {item.strip() for item in raw.split(",") if item.strip()}


def _is_request_like(message: object) -> bool:
    return isinstance(message, dict) and "method" in message


def _is_response_like(message: object) -> bool:
    return isinstance(message, dict) and ("result" in message or "error" in message)


class MCPHandler(BaseHTTPRequestHandler):
    server_version = "MemPalaceMCPHTTP/1.0"

    def _cors_origin(self) -> str | None:
        origin = self.headers.get("Origin")
        allowed = _allowed_origins()
        if not origin or not allowed:
            return None
        if origin in allowed:
            return origin
        return None

    def _write_cors_headers(self) -> None:
        origin = self._cors_origin()
        if not origin:
            return
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Vary", "Origin")

    def _send_json(self, payload: object, status: int = HTTPStatus.OK) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self._write_cors_headers()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _send_status(self, status: int) -> None:
        self.send_response(status)
        self._write_cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _validate_origin(self) -> bool:
        origin = self.headers.get("Origin")
        allowed = _allowed_origins()
        if not origin or not allowed:
            return True
        return origin in allowed

    def do_GET(self) -> None:
        if self.path != "/mcp":
            self._send_status(HTTPStatus.NOT_FOUND)
            return
        self._send_status(HTTPStatus.METHOD_NOT_ALLOWED)

    def do_DELETE(self) -> None:
        if self.path != "/mcp":
            self._send_status(HTTPStatus.NOT_FOUND)
            return
        self._send_status(HTTPStatus.METHOD_NOT_ALLOWED)

    def do_OPTIONS(self) -> None:
        if self.path != "/mcp":
            self._send_status(HTTPStatus.NOT_FOUND)
            return
        if not self._validate_origin():
            self._send_status(HTTPStatus.FORBIDDEN)
            return
        self.send_response(HTTPStatus.NO_CONTENT)
        self._write_cors_headers()
        self.send_header("Access-Control-Max-Age", "600")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_POST(self) -> None:
        if self.path != "/mcp":
            self._send_status(HTTPStatus.NOT_FOUND)
            return
        if not self._validate_origin():
            self._send_status(HTTPStatus.FORBIDDEN)
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_status(HTTPStatus.BAD_REQUEST)
            return

        raw_body = self.rfile.read(content_length)
        if not raw_body:
            self._send_status(HTTPStatus.BAD_REQUEST)
            return

        try:
            payload = json.loads(raw_body.decode("utf-8"))
        except json.JSONDecodeError:
            self._send_status(HTTPStatus.BAD_REQUEST)
            return

        if isinstance(payload, list):
            if not payload:
                self._send_status(HTTPStatus.BAD_REQUEST)
                return

            if all(not _is_request_like(item) for item in payload):
                self._send_status(HTTPStatus.ACCEPTED)
                return

            responses = []
            for item in payload:
                if not isinstance(item, dict):
                    continue
                response = handle_request(item)
                if response is not None:
                    responses.append(response)
            if not responses:
                self._send_status(HTTPStatus.ACCEPTED)
                return
            self._send_json(responses)
            return

        if not isinstance(payload, dict):
            self._send_status(HTTPStatus.BAD_REQUEST)
            return

        if not _is_request_like(payload):
            if _is_response_like(payload) or payload.get("method", "").startswith("notifications/"):
                self._send_status(HTTPStatus.ACCEPTED)
                return
            self._send_status(HTTPStatus.BAD_REQUEST)
            return

        response = handle_request(payload)
        if response is None:
            self._send_status(HTTPStatus.ACCEPTED)
            return
        self._send_json(response)

    def log_message(self, format: str, *args: object) -> None:
        logger.info("%s - %s", self.address_string(), format % args)


def main() -> None:
    parser = argparse.ArgumentParser(description="MemPalace MCP Streamable HTTP server")
    parser.add_argument("--host", default=os.environ.get("MEMPALACE_HTTP_HOST", "127.0.0.1"))
    parser.add_argument(
        "--port", type=int, default=int(os.environ.get("MEMPALACE_HTTP_PORT", "8765"))
    )
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(message)s")
    server = ThreadingHTTPServer((args.host, args.port), MCPHandler)
    logger.info("MemPalace MCP HTTP server listening on http://%s:%s/mcp", args.host, args.port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
