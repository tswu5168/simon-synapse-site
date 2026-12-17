import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://simonsynapse.net",
  output: "static",
  integrations: [sitemap({ customPages: ["https://simonsynapse.net/ziwei/"] })],
  markdown: {
    processor: unified(),
  },
  devToolbar: {
    enabled: false,
  },
  vite: {
    build: {
      // Three.js 場景約 552 kB minified、138 kB gzip；保留 600 kB 回歸上限。
      chunkSizeWarningLimit: 600,
    },
  },
  trailingSlash: "never",
  // 輸出 about.html 而不是 about/index.html：
  // Cloudflare Pages 會把 /about 直接回應 about.html，不再 308 轉到 /about/，
  // 讓 canonical、sitemap 與實際網址一致（Search Console「頁面會重新導向」）。
  build: {
    format: "file",
  },
});
