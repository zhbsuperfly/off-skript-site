// Vercel Web Analytics: cookieless page views, imported once by each page's script. Live site only, so local previews
// don't ask for a script that only exists on Vercel.
import { inject } from "@vercel/analytics";

if (!/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname)) inject({ mode: "production" });
