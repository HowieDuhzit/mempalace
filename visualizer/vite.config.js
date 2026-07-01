import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const mcpTarget = env.MEMPALACE_MCP_TARGET || "http://127.0.0.1:8765";

  return {
    plugins: [react()],
    server: {
      proxy: {
        "/mcp": {
          target: mcpTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
