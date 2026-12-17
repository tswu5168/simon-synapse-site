---
title: 首件檢查表為什麼總是流於形式？用 Vibe Coding 做一張現場真的會填的表
description: 首件表流於形式，通常不是現場不認真，而是表單設計讓人只能補填。五個設計方法：只打工單號、開單凍結範本、依途程展開站別、NG 不能洗白、防呆做在資料來源。
publishedAt: 2026-12-17
updatedAt: 2026-12-17
category: 作品紀錄
tags: [MES, 首件檢查, Vibe Coding, SMT, DIP, 中小工廠, 品質管理]
author: 賽腦耶
sources:
  - title: 同名影片（Tiger Wu，2026-12-17 公開）
    url: https://www.youtube.com/watch?v=fsmqMIDjo9g
  - title: SMT First Article Inspection：Line Changeover Checklist（JIAHON）
    url: https://jiahon.com.tw/en/smt-first-article-inspection-line-changeover-checklist/
  - title: SMT First Article Inspection（PCB and Assembly）
    url: https://pcbandassembly.com/capability/smt-first-article-inspection/
  - title: First Article Inspection Training for Suppliers, AS9102 Rev. C（Teledyne Controls）
    url: https://teledynecontrols.com/en-us/who-we-are/suppliers/Documents/Teledyne%20Controls%20First%20Article%20Inspection%20Report%20Training%20for%20Suppliers,%20AS9102C.pdf
aiAssisted: true
draft: false
featured: false
seoTitle: 首件檢查表為什麼流於形式｜Simon Synapse
seoDescription: 外觀一模一樣的料放錯容值、二極體極性放反，靠人眼認真看防不住。首件表要回答換了什麼、確認哪幾項、誰放行，五個設計方法讓現場真的會填。
socialImage: /images/og/simon-synapse-default.png
---

## 先講結論

換線備料的時候，有一顆外觀長得一模一樣的被動元件，容值放錯了。或是二極體，極性放反了。首件檢查用肉眼大概看過，沒對照料表實測，產線就開跑。SMT 速度多快？幾十分鐘，兩百片跑完。等進到電測站，整批亮紅燈，全部進重工區，吹拔重焊。

這件事能怪現場不認真嗎？外觀一模一樣的料，本來就不是靠人眼認真看能防住的。**首件表流於形式，通常不是現場的態度問題，是表單設計讓人只能補填。**

同名影片已於 2026-12-17 公開：[《首件檢查表為什麼總是流於形式？用 Vibe Coding 做一張現場真的會填的表》](https://www.youtube.com/watch?v=fsmqMIDjo9g)。

## 一張好表只回答三件事

首件檢查表不是稽核應付文件，也不是把所有項目塞滿一頁，更不是事後證明有檢查。一張好表只回答三件事：**這次換了什麼、要確認哪幾項、誰放行、什麼時候放行。**

換線的時候稼動率在燒，品管同時顧好幾條線還沒走到，線長只能先喊開跑。回答不了這三件事的表，現場就只會在交班前一次補簽完。

## 五個設計方法

### 1. 只打一個工單號，其他全鎖死

開單只輸入工單號，料號、版本、數量全部由系統唯讀帶入。現場不用手抄，打錯就作廢重開，不讓大家改來改去。能改表頭，等於留一個繞過系統的口。

### 2. 開單那一秒，題目就拍板定案

開單當下把檢查範本整份複製進這張單。之後品管怎麼改新版表單，都不會動到舊紀錄。品質紀錄是稽核文件，不能今天改範本，昨天的單就變樣。

### 3. 工單走哪幾站，系統自己長出來

不用人工亂勾站別，這張工單的途程走哪幾站，檢查區塊就自動展開，每站獨立簽核。SMT 怕機器設錯、整批複製錯誤；DIP 怕治具拿錯、人手插錯，像過錫爐治具拿到舊版，裝殼測試才發現。站別跟著途程走，才不用一張萬用表打天下。查不到途程，直接擋開單。

### 4. 異常不能洗白，不適用不等於合格

每一項逐項點 OK、NG 或不適用。只有 OK 能審核結案，點 NG 強制寫原因。就算修好重測，紀錄裡還是看得到它曾經出過錯。以前分不出是還沒做，還是做了沒過，現在一眼就看得出來。

### 5. 把關卡做在系統裡，不靠人眼盯

刷錯序號馬上擋，簽核認帳號不代簽，只要動到關鍵資料，系統自動記下是誰改的、什麼時候改、原本是什麼、後來改成什麼。防呆做在資料來源，不做在人身上。

## 用 Vibe Coding 做原型

這套邏輯用 Vibe Coding 不難做，把規則講清楚就能跑。影片資訊欄的完整提示詞是：

> 做一個首件檢查表網頁：輸入工單號後，表頭欄位唯讀帶入不可修改；依工單途程自動展開檢查站別，每站有獨立檢查項與簽核；每項只能選 OK、NG、不適用，選 NG 必須填原因且結案按鈕鎖定；開單時複製範本快照，之後改範本不影響已開單據；序號輸入即時查核是否屬於該工單，錯誤跳紅框警告。請用單一網頁實作，並內建 3 筆模擬工單與途程假資料（包含 SMT 與 DIP 產線），無需串接後端資料庫即可直接點擊測試。

## 結尾

首件檢查的目的，是在第一片之前把錯誤攔下來，不是在整批做完之後證明有檢查。表設計對了，現場自然會填；設計錯了，再認真的人也只能補簽。

你們廠的首件，最常漏檢哪一項？
