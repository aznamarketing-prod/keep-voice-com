// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  vite: { optimizeDeps: {exclude: ["@ffmpeg/ffmpeg", "@ffmpeg/util"]}, plugins: [VitePWA({
    outDir: "dist/client", registerType: "autoUpdate", injectRegister: null, devOptions: {enabled:false},
    manifest: {name:"keep-voice.com — Remove Music, Keep Voice",short_name:"keep-voice.com",start_url:"/",display:"standalone",theme_color:"#ffffff",background_color:"#ffffff",icons:[{src:"/pwa-192x192.png",sizes:"192x192",type:"image/png"},{src:"/pwa-512x512.png",sizes:"512x512",type:"image/png"},{src:"/pwa-maskable-512x512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}]},
    workbox: {navigateFallback:null,maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,globPatterns:["**/*.{js,css,png,svg,ico,woff2}"],runtimeCaching:[
      {urlPattern: ({request,url}) => request.mode === "navigate" && !url.pathname.startsWith("/~oauth"),handler:"NetworkFirst"},
      {urlPattern: /\/__l5e\/assets-v1\//,handler:"CacheFirst",options:{cacheName:"offline-wasm-engines",cacheableResponse:{statuses:[0,200]}}},
      {urlPattern: /\/assets\/.*[-.][a-zA-Z0-9_-]{8,}\.(js|css)$/,handler:"CacheFirst"}
    ]}
  })] },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
