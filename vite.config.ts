import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

/**
 * Production: one IIFE bundle (dist/main.js + dist/main.css) loaded by the plugin.
 * React is EXTERNAL: WordPress provides it (react, react-dom, react-jsx-runtime; WP 6.6+).
 * Vite 6 (Vite 8 drops the UI package's per-component CSS).
 */
export default defineConfig(({ command }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      src: path.resolve(__dirname, "src"),
    },
    // One copy of React and react-hook-form for the app and the UI package.
    dedupe: ["react", "react-dom", "react-hook-form", "zod"],
  },
  define: command === "build" ? { "process.env.NODE_ENV": JSON.stringify("production") } : {},
  // Keep __("Text", "syncifyer-catalog-mode") calls readable for `wp i18n make-pot`.
  esbuild: { minifyIdentifiers: false },
  server: { port: 5175 },
  build: {
    target: "es2018",
    outDir: "dist",
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: "src/main.tsx",
      name: "SynccmAdmin",
      formats: ["iife"],
      fileName: () => "main.js",
      cssFileName: "main",
    },
    rollupOptions: {
      external: ["react", "react-dom", "react-dom/client", "react/jsx-runtime"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
          "react-dom/client": "ReactDOM",
          "react/jsx-runtime": "ReactJSXRuntime",
        },
      },
    },
  },
}));
