import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://simonsynapse.net",
  output: "static",
  integrations: [
    sitemap({
      customPages: ["https://simonsynapse.net/ziwei/"],
      // Cloudflare Pages 會把 /about 308 到 /about/，sitemap 直接列最終網址
      serialize(item) {
        if (!item.url.endsWith("/")) item.url = `${item.url}/`;
        return item;
      },
    }),
  ],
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
});
