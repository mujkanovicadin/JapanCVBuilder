// Vite builds the app; the `test` block configures Vitest (unit tests in tests/).
// defineConfig comes from vitest/config so the `test` key is type-checked.
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: { globals: true, environment: "node", include: ["tests/**/*.test.ts"] },
});
