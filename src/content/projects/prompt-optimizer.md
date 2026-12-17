---
title: 賽腦爺 提示詞最佳話：免費、不存資料的提示詞改寫工具
description: 以開源 Prompt Optimizer 為基礎改版，內建 OpenRouter 免費模型，打開就能改寫提示詞；另有毒舌評審、戰力卡、台灣用語檢查與 AI 程式代理指令範本，支援繁中、英文、日文。
publishedAt: 2026-12-17
updatedAt: 2026-12-17
category: AI 工具
tags: [提示詞, Prompt Optimizer, OpenRouter, 免費模型, Cloudflare]
author: 賽腦耶
sources:
  - title: 賽腦爺 提示詞最佳話
    url: https://prompt.simonsynapse.net/
  - title: 本站改版原始碼（AGPL-3.0）
    url: https://github.com/tswu5168/prompt-optimizer
  - title: Prompt Optimizer 原始專案（linshenkx）
    url: https://github.com/linshenkx/prompt-optimizer
  - title: OpenRouter API 用量限制
    url: https://openrouter.ai/docs/api-reference/limits
aiAssisted: true
draft: false
featured: false
seoTitle: 賽腦爺 提示詞最佳話作品案例｜Simon Synapse
seoDescription: 免費提示詞改寫工具，內建 OpenRouter 免費模型輪詢、毒舌評審與戰力卡、台灣用語檢查，說明架構與額度保護。
socialImage: /images/og/simon-synapse-default.png
projectUrl: https://prompt.simonsynapse.net/
status: 運作中
---

## 專案目標

把寫得粗略的提示詞，改寫成角色、條件、輸出格式都說清楚的版本。訪客不需要申請 API 金鑰，打開網頁就能用，也不必註冊帳號。

## 和原始專案的差異

工具改自 linshenkx 的開源專案 Prompt Optimizer，保留原本的改寫、比較與評估功能，再加上：

- 內建免費模型：前端只看得到公開的模型代號，金鑰只存在 Cloudflare。
- 毒舌評審：先打分數、用三段嗆度點評，再給改良版；只評提示詞，不評人。
- 戰力卡：最佳化前後的分數圖卡在瀏覽器裡產生，不上傳。
- 台灣用語檢查：簡體字轉繁體，再把常見的大陸用語換成台灣用語，全程在瀏覽器處理。
- AI 程式代理指令範本：把需求改寫成 Claude Code、Codex 能直接執行、可以驗收的指令。
- 介面支援繁體中文、英文、日文，內建範本改為台灣繁體用語。

## 免費模型輪詢

後端是 Cloudflare Pages Function。模型清單由內建清單加上每小時從 OpenRouter 自動抓到的免費模型組成，每次請求從下一個模型開始輪詢；沒有額度的模型冷卻 10 分鐘，其他錯誤冷卻 2 分鐘。全部試過仍失敗時，網頁會跳出「目前沒有可用額度，請之後再試」的視窗，不讓畫面卡住。

## 額度保護與隱私

每人每分鐘與每日都有次數上限，全站也有每日上限，與天紀紫微斗數共用的 OpenRouter 額度因此保留緩衝。系統只保存匿名化的每日次數，2 天後自動刪除，不保存提示詞與結果；使用者的設定與收藏只存在自己的瀏覽器。

## 授權

原始專案採 AGPL-3.0 授權，本站修改後的原始碼同樣公開在 GitHub。

## 限制

免費模型的品質、速度與可用性會變動，尖峰時段可能需要等候或暫時無法使用。部分免費模型的供應商可能依其政策保留請求內容，請勿輸入個人資料或機密。AI 產生的內容可能有錯，請自行判斷後使用。
