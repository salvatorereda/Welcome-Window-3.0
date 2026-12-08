// Rebuilds the claude.ai Artifact bundle into artifact/:
// a single IIFE app.js + app.css, the welcome-home/ assets and index.html.
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

const html = `<title>Welcome Window 2027</title>
<link rel="stylesheet" href="app.css">
<style>
  :root { color-scheme: light; --page-bg: #ffffff; --ink: #363545; }
  body { background: var(--page-bg); color: var(--ink); }
</style>
<div id="root"></div>
<script src="app.js"></script>
`;

const writeHtml = (): Plugin => ({
  name: "artifact-html",
  closeBundle() {
    fs.writeFileSync(path.resolve(__dirname, "artifact/index.html"), html);
  },
});

export default defineConfig({
  base: "./",
  plugins: [react(), writeHtml()],
  build: {
    outDir: "artifact",
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: path.resolve(__dirname, "src/main.tsx"),
      output: {
        format: "iife",
        entryFileNames: "app.js",
        assetFileNames: (info) => (info.name?.endsWith(".css") ? "app.css" : "assets/[name][extname]"),
        inlineDynamicImports: true,
      },
    },
  },
});
