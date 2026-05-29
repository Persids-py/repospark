# RepoSpark

> 幫開源作者把 GitHub 專案整理成更容易被理解、收藏、分享與貢獻的 Launch Kit。

![license](https://img.shields.io/badge/license-MIT-2f855a)
![no backend](https://img.shields.io/badge/no_backend-static_app-2563eb)
![language](https://img.shields.io/badge/readme-繁體中文-c07a18)

RepoSpark 是一個不需要後端、不需要登入、打開就能用的開源專案包裝工具。你輸入專案名稱、定位、功能亮點與技術棧，它會即時產生：

![RepoSpark 介面截圖](docs/repospark.png)

## 最快使用方式

把 GitHub repository URL 貼到頁面上方的輸入框，按下「生成」，RepoSpark 會自動讀取 repo 名稱、描述、homepage、license、語言、topics，以及可用的 `package.json`，接著產生 README 與完整 Launch Kit。

支援的格式包含：

```text
https://github.com/owner/repo
github.com/owner/repo.git
owner/repo
https://github.com/owner/repo/tree/main/src
```

- README.md
- LAUNCH_CHECKLIST.md
- CONTRIBUTING.md
- SECURITY.md
- `.github/ISSUE_TEMPLATE/bug_report.md`
- `.github/ISSUE_TEMPLATE/feature_request.md`
- `.github/ISSUE_TEMPLATE/good_first_issue.md`
- `.github/workflows/ci.yml`
- SOCIAL_POSTS.md
- GitHub topics 建議
- GitHub social preview 封面圖
- Launch readiness score
- Launch Pack JSON，可一次帶走所有建議檔案

它不是要取代你的思考，而是把「專案要怎麼讓路人 10 秒內看懂」這件事變得更具體。

## 為什麼做這個？

很多 GitHub 專案不是做得不好，而是第一眼不夠清楚：

- README 沒有說明它解決誰的什麼問題
- 沒有 Demo、安裝方式或最小使用範例
- 沒有 issue template，想貢獻的人不知道怎麼開始
- 沒有 topics，搜尋與推薦曝光都比較弱
- 發布時沒有文案，做完就沉了

RepoSpark 把這些容易被忽略的「開源展示細節」集中成一個小工具。

## 功能

- **即時 README 產生器**：輸入專案資訊後立即生成繁體中文 README 草稿。
- **多語系輸出**：支援繁體中文、英文與日文 README 草稿。
- **README 模板**：提供工具型、函式庫、資源清單、桌面軟體四種定位。
- **Launch Checklist**：列出發布前應該補齊的文件、Demo、CI 與社群準備。
- **完整開源文件包**：產生 CONTRIBUTING、SECURITY、CI workflow 與 issue templates。
- **社群發布文案**：產生短版、GitHub 發布文、Reddit / Discord 版文案。
- **Topics 建議**：依專案類型與技術棧生成 GitHub topics。
- **封面圖下載**：用 Canvas 產生 GitHub social preview 風格圖。
- **GitHub / package.json 匯入**：可從 repo URL 或 package.json 自動帶入名稱、描述、技術棧與授權。
- **本機儲存**：資料存在瀏覽器 localStorage，不上傳任何內容。

## 快速開始

```bash
npm install
npm run serve
```

打開：

```text
http://127.0.0.1:8000/
```

如果只想跑測試：

```bash
npm test
```

## 適合誰？

- 想讓自己的 GitHub 專案更容易被看懂的開源作者
- 正在整理作品集的學生或轉職者
- 想快速建立 README、issue template、roadmap 的維護者
- 想做 side project launch，但不想從空白文件開始的人

## 專案結構

```text
.
├── index.html              # 單頁工具介面
├── src/
│   ├── app.js              # UI 狀態、Canvas 封面、下載與複製
│   ├── generator.js        # Launch Kit 產生器核心
│   └── styles.css          # 介面樣式
├── tests/
│   └── generator.test.mjs  # 核心輸出測試
└── .github/
    └── workflows/          # CI 與 GitHub Pages 部署
```

## Roadmap

- [x] 多語系輸出：繁中、英文、日文
- [x] 產生 CONTRIBUTING.md、SECURITY.md 與 CI workflow
- [x] 產生完整 `.github/ISSUE_TEMPLATE` 內容
- [x] 支援從 `package.json` 或 GitHub repo URL 自動讀取資訊
- [x] 提供多種 README 風格模板
- [ ] 匯出真正的 zip 檔，而不是 Launch Pack JSON
- [ ] GitHub repository health check 加入 stars、issues、最近 commit 與 release 狀態
- [ ] 讓使用者自訂 README 區塊排序

## 設計原則

- **不需要帳號**：所有內容都在瀏覽器本機產生。
- **不依賴 AI API**：沒有金鑰、費用或隱私問題。
- **輸出可直接修改**：產生的是草稿，不是封死的模板。
- **先讓專案被理解**：比起堆滿徽章，更重視第一眼能不能說清楚價值。

## 貢獻

歡迎開 issue 分享你覺得「最容易讓 GitHub 專案加分」的 README 結構、發布清單或文件模板。也歡迎提交新的輸出模板。

建議的第一批貢獻：

- 改善 README 產生文案
- 補更多專案類型 topics
- 加入英文輸出
- 補充更多測試案例
- 設計新的封面圖樣式

## 授權

MIT
