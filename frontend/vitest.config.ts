import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["__tests__/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@/components": path.resolve(__dirname, "./src/components"),
      "@/middleware": path.resolve(__dirname, "./src/middleware.ts"),
      "@/app": path.resolve(__dirname, "./src/app"),
      "@": path.resolve(__dirname, "./"),
    },
  },
});
