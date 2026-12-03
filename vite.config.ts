import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "/back-row/",
  test: {
    testTimeout: 60000,
  },
});
