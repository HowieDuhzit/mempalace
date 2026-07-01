# MemPalace Visualizer

An isolated Vite + React + React Three Fiber frontend that renders the palace as a 3D layout.

## Run it

1. Start the MemPalace HTTP server:

```bash
python -m mempalace.mcp_http_server
```

2. In another shell, install the visualizer dependencies:

```bash
npm install
```

3. Start the frontend dev server:

```bash
npm run dev
```

The Vite dev server proxies `/mcp` to `http://127.0.0.1:8765` by default.

## Browser Access Without Proxy

If you want the browser to call the MemPalace server directly, allow the Vite origin before starting `mempalace.mcp_http_server`:

```bash
export MEMPALACE_ALLOWED_ORIGINS=http://127.0.0.1:5173,http://localhost:5173
```

Then either keep using the proxy, or point the frontend directly at the server:

```bash
VITE_MCP_URL=http://127.0.0.1:8765/mcp npm run dev
```

## Notes

- The MVP uses `mempalace_status` and `mempalace_get_taxonomy`.
- Wings are rendered as districts, rooms as towers, and drawer counts drive tower height.
- Tunnels and deeper graph overlays are not included yet.
