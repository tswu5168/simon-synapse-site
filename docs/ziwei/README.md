# 天紀紫微斗數（/ziwei）

正式網址：https://simonsynapse.net/ziwei/

## 檔案

| 路徑 | 用途 |
|---|---|
| `public/ziwei/index.html` | 前端單頁：排盤（iztro）、運限、AI 解盤介面 |
| `functions/api/ziwei-ai.js` | Cloudflare Pages Function：免費模型輪流解盤、防刷 |
| `src/content/projects/tianji-ziwei.md` | 首頁「作品實證」的作品案例 |
| `docs/ziwei/dev-plan.md` | 原始開發計畫 |

## 架構

```
瀏覽器（iztro 排盤）
   |  按「開始解盤」：命盤文字 + 裝置 ID + Turnstile token
   v
Cloudflare 邊緣限流（同一 IP 10 秒 1 次）
   v
/api/ziwei-ai（Pages Function）
   |- 結果快取（KV，同盤同主題 30 天）
   |- Turnstile 驗證
   |- 同一 IP 60 秒冷卻
   |- 每日上限：IP 5、裝置 5、全站 500
   v
OpenRouter 免費模型（8 個輪流，20 秒沒正文就換下一個）
```

## Cloudflare 設定（Pages 專案 simon-synapse-site → 設定 → 生產）

| 名稱 | 類型 | 說明 |
|---|---|---|
| `OPENROUTER_API_KEY` | Secret | OpenRouter 金鑰（Key 名稱 ziwei-simonsynapse，額度上限 1 美元） |
| `TURNSTILE_SECRET` | Secret | Turnstile 小工具 ziwei-ai 的 Secret key |
| `ZIWEI_KV` | KV 繫結 | KV 命名空間 ziwei-ai |
| `DAILY_LIMIT_GLOBAL` | 文字（選填） | 覆寫全站每日上限，預設 500 |

另有網域 simonsynapse.net 的限速規則「ziwei-ai 限速」：URI 路徑等於 `/api/ziwei-ai`，同一 IP 10 秒超過 1 次即封鎖 10 秒。

Turnstile Site key（公開值）寫在 `public/ziwei/index.html` 的 `TURNSTILE_SITEKEY`。

## 更新免費模型清單

1. 到 https://openrouter.ai/models 搜尋 `:free`。
2. 修改 `functions/api/ziwei-ai.js` 的 `FREE_MODELS`。
3. 推上 `main`，Cloudflare 自動部署。

## 出生時間校正、格局判定、流月流日（2026-12-15）

- 出生時間校正：表單輸入「幾點幾分」與台灣縣市。先依 IANA tz `Asia/Taipei` 判斷夏令時間（1946–1961、1974–1975、1979）與 1937-10-01～1945-09-21 的日本時間，需要時扣 60 分；再加經度修正 `(經度−120)×4 分` 與均時差（NOAA 近似式），得到真太陽時後決定時辰。跨日時改用換日後的國曆日期排盤。勾選「只知道時辰」則不校正。
- 格局判定：`public/ziwei/patterns.js`，由 Renhuai123/ziwei-doushu（MIT）的 `lib/ziwei/patterns*.ts` 以 OpenCC 轉台灣繁體、接上 iztro 結構後用 esbuild 打包（全域 `ZWPAT.detect(astrolabe, age)`）。原始碼與打包方式放在 tianji-ziwei repo 的 `patterns/`。
- 運限：流年／流月／流日三層，使用 iztro `horoscope(date, timeIndex)` 的 `yearly`、`monthly`、`daily`。
