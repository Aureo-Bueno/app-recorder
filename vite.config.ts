import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ mode }) => ({
  plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
  build: {
    // Modern target for current Chrome/Edge/Firefox/Safari.
    target: "es2022",
    // Disables gzip size reporting to speed up CI builds a bit.
    reportCompressedSize: false,
    // Keep sourcemaps for non-production builds only.
    sourcemap: mode !== "production",
  },
  server: {
    // Pre-transform key entry files to improve dev cold start.
    warmup: {
      clientFiles: ["app/root.tsx", "app/routes.ts"],
    },
  },
}));
