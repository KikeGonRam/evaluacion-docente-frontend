import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname) } },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["lib/**", "hooks/**", "components/forms/**", "components/ui/**", "components/ActionFeedback.tsx", "app/backend/**"],
      thresholds: { lines: 80, statements: 80, functions: 75 },
    },
  },
});
