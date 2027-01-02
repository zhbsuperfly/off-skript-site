// Playwright's pre-installed Chromium, with WebGL2 through SwiftShader (no GPU in the render box).
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
export const launch = () => chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
// collect console errors and page errors for a page
export const watchErrors = (page) => { const errs = []; page.on("console", (m) => m.type() === "error" && errs.push(m.text())); page.on("pageerror", (e) => errs.push(String(e))); return errs; };
