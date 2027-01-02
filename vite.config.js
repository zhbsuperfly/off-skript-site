// Multi-page build: the studio site, the about page (about/index.html), plus unlisted pitch pages under /p/<slug>/ (each has its own index.html).
// Pitch media lives in public/p/<slug>/ and is copied as-is.
// film/index.html is left out on purpose: it only renders the brand film (tools/film/render.mjs runs it on the dev server) and must not deploy.
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        about: resolve(__dirname, "about/index.html"),
        "gstar-x-marshall": resolve(__dirname, "p/gstar-x-marshall/index.html"),
      },
    },
  },
});
