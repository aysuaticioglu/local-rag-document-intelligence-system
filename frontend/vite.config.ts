import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    host: "0.0.0.0",

    proxy: {
      "/ask": {
        target: "http://backend:8000",
        changeOrigin: true,
      },

      "/documents": {
        target: "http://backend:8000",
        changeOrigin: true,
      },

      "/knowledge-base": {
        target: "http://backend:8000",
        changeOrigin: true,
      },
    },
  },
});