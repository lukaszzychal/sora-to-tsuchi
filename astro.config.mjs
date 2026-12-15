// @ts-check
import { defineConfig } from "astro/config";

// Demo with fictional data: indexing stays OFF (noindex in layout and _headers).
const site = process.env.SITE_URL ?? "https://sora-to-tsuchi.lukaszzychal.dev";

export default defineConfig({
  site,
  trailingSlash: "always",
  i18n: { locales: ["pl", "en"], defaultLocale: "pl", routing: { prefixDefaultLocale: false } },
  // Scripts always as separate files (CSP script-src 'self' blocks inline scripts).
  vite: { build: { assetsInlineLimit: 0 } },
  build: { inlineStylesheets: "always" },
});
