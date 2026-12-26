// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Informations des pages légales : intégrées au site seulement si LEGAL_PUBLISH vaut « oui » (voir src/lib/legal.ts).
const legal =
  process.env["LEGAL_PUBLISH"] === "oui"
    ? Object.fromEntries(Object.entries(process.env).filter(([key]) => /^LEGAL_(PUBLISHER|SELLER)_/.test(key)))
    : {};

export default defineConfig({
  vite: { define: { __LEGAL__: JSON.stringify(legal) } },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
