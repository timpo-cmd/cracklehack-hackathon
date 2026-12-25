import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// Relative paths, so the build runs at a domain root and in a GitHub Pages subfolder.
export default defineConfig({ base: "./", plugins: [react()] });
