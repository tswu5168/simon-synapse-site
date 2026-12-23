---
title: 天紀紫微斗數：開源排盤與免費模型 AI 解盤
description: 以開源 iztro 引擎排出十二宮命盤、大限與流年，再依性格、事業、感情、流年四個主題，用 OpenRouter 免費模型輪流產生解盤，並以多層限流保護額度。
publishedAt: 2026-12-15
updatedAt: 2026-12-15
category: AI 工具
tags: [紫微斗數, iztro, OpenRouter, 免費模型, Cloudflare]
author: 賽腦耶
sources:
  - title: 天紀紫微斗數
    url: https://simonsynapse.net/ziwei/
  - title: iztro 紫微斗數排盤引擎
    url: https://github.com/SylarLong/iztro
  - title: OpenRouter API 用量限制
    url: https://openrouter.ai/docs/api-reference/limits
  - title: ziwei-doushu 開源排盤引擎（格局規則來源，MIT）
    url: https://github.com/Renhuai123/ziwei-doushu
  - title: IANA tz 資料庫：Asia/Taipei 夏令時間紀錄
    url: https://github.com/eggert/tz/blob/main/asia
aiAssisted: true
draft: false
featured: false
seoTitle: 天紀紫微斗數作品案例｜Simon Synapse
seoDescription: 開源 iztro 排盤加上 OpenRouter 免費模型輪流解盤，說明主題切片提示詞、模型輪替與五層防刷設計。
socialImage: /images/og/simon-synapse-default.png
projectUrl: https://simonsynapse.net/ziwei/
status: 運作中
---

## 專案目標

在不收集訓練資料、不微調模型的前提下，做一個可以直接使用的紫微斗數工具：曆法與安星交給開源引擎，確保排盤可重現；AI 只負責把命盤翻成白話解讀。

## 排盤

排盤由 MIT 授權的 iztro 在瀏覽器內計算，支援國曆、農曆、閏月與早晚子時。命盤以傳統 4×4 宮格呈現主星亮度、生年四化，點選宮位會標出三方四正；運限分頁可切換流年、流月、流日，查任一天的運限命宮與四化。

## 出生時間校正

時辰排錯，整張盤就錯。輸入幾點幾分與出生縣市後，系統先判斷台灣當年是否實施夏令時間（1946–1961、1974–1975、1979 年的部分月份）或 1937–1945 年的日本時間，需要時扣 1 小時；再依經度與均時差換成真太陽時，最後才決定時辰。只知道時辰的人可以略過校正。

## 格局判定

格局規則移植自開源專案 ziwei-doushu（MIT 授權），依《紫微斗數全書》等古書條件逐條判定，列出成立、加分與破格條件與出處。判定結果也會送給 AI，要求它以此為準，不自行杜撰格局。

## AI 解盤

解盤取向參考倪海厦《天紀》課程的紫微斗數：先定格局、再看主星強弱、最後論四化引動。為了讓輕量模型不漏看煞星、不編造星曜，每次只送出與主題相關的 4～6 個宮位，並要求每個論點都指出命盤依據。

後端只使用 OpenRouter 的免費模型，8 個模型輪流上場；單一模型 20 秒內沒有寫出正文就換下一個，全部失敗時明確告知額度用罄，不讓畫面卡住。

## 額度保護

為了避免免費額度被快速燒完，系統疊了五層限制：瀏覽器 60 秒冷卻、Cloudflare 邊緣限流、Turnstile 機器人驗證、以 KV 記錄的 IP／裝置／全站每日上限，以及同一張盤同一主題的結果快取。

## 限制

命理內容僅供參考，不構成醫療、法律或投資建議。本站與倪海厦先生、漢唐中醫及其相關單位無任何關係。免費模型的品質與可用性會變動，解讀結果可能因模型不同而有差異。

## 紫微斗數教學

看不懂命盤可以先看[紫微斗數教學](/ziwei/guide)：每篇回答一個問題，並內建小工具，輸入生日就能算出自己的結果。建議從[新手看盤指南](/ziwei/guide/how-to-read)開始。
