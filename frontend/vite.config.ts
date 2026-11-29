import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  envDir: "..",
  plugins: [react(), tailwindcss()],
  // One shared copy of React and the 3D stack. Without this the dev server can
  // pre-bundle @react-three/fiber twice, and drei then can't find the Canvas.
  resolve: {
    dedupe: ["react", "react-dom", "three", "@react-three/fiber", "@react-three/drei"],
  },
  optimizeDeps: {
    include: ["three", "@react-three/fiber", "@react-three/drei", "gsap", "gsap/ScrollTrigger", "@gsap/react", "lenis"],
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: { "/api": process.env.API_PROXY_TARGET || "http://127.0.0.1:3001" },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ["framer-motion"],
          localization: ["i18next", "react-i18next"],
        },
      },
    },
  },
});
