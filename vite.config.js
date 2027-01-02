// Multi-page build: the studio site, the about page (about/index.html), plus unlisted pitch pages under /p/<slug>/ (each has its own index.html).
// Pitch media lives in public/p/<slug>/ and is copied as-is.
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        // about: resolve(__dirname, "about/index.html"),   // hidden until the real team details are in (Zach, 2027-01-02); still opens in `npm run dev`
        work: resolve(__dirname, "work/index.html"),
        "gstar-x-marshall": resolve(__dirname, "p/gstar-x-marshall/index.html"),
      },
    },
  },
});
