import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/phaser/")) return "phaser";
        },
      },
    },
  },
  server: { port: 4040 },
});
