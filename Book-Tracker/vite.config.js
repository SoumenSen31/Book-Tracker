import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base: "./" makes the build work from any sub-path — e.g. GitHub Pages at
// https://<user>.github.io/Book-Tracker/ — without hard-coding the repo name.
// If you deploy to a custom domain root, you can change it back to "/".
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
