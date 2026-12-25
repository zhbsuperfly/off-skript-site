# Material tools

- **`public/mat/caps.webp`**: three 128 px tiles (milk, coral, clear glass). Each stores the average colour of the logo artwork for every surface direction, found by inflating the logo's outline and reading its pixels. `sample-logo.html` makes it.
- **`public/mat/word-*.webp`**: lettering maps. `bake-words.html` makes them. To add a word, add it to `WORDS`, run the page, copy the file to `public/mat/` and list it in `src/skin.js`.

Both pages POST their output to the server they are opened from. `bake-words.html` needs `fr-i.woff2` and `fr-n.woff2` (the Fraunces latin "full" italic and normal files from `node_modules/@fontsource-variable/fraunces/files`) beside it; `sample-logo.html` needs the three `mark-*.webp` files from `public/brand`. Run them outside `public/` so they never ship. `serve.py <folder>` serves that folder and saves the uploads to `<folder>/out`.

# QA

- **`qa/mobile-audit.mjs`**: phone check for any page (sideways scroll, small tap targets, tiny text, console errors), with screenshots. Usage is at the top of the file and in `HANDOVER.md`.
