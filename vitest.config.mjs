import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "src"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./vitest.setup.js",
    include: ["src/**/*.test.js", "src/**/*.test.jsx"],
    passWithNoTests: true,
  },
});
