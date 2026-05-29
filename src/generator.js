export const sampleProject = {
  name: "PocketOps",
  tagline: "一個給獨立開發者使用的本機工作流控制台，集中管理腳本、環境變數與發布檢查。",
  audience: "獨立開發者、小型產品團隊、開源維護者",
  category: "developer-tool",
  features:
    "不用登入，所有資料保存在本機\n一鍵執行常用 npm / Python / Docker 指令\n發布前自動檢查 README、license、測試與環境變數\n可匯出團隊共享的 workspace preset",
  stack: "TypeScript, Tauri, SQLite, React",
  demoUrl: "https://example.com/demo",
  license: "MIT",
  install: "npm install",
  run: "npm run dev",
};

const categoryTopics = {
  "developer-tool": ["developer-tools", "productivity", "workflow", "opensource"],
  "ai-tool": ["ai", "llm", "prompt-engineering", "automation"],
  "frontend-app": ["frontend", "webapp", "javascript", "ui"],
  cli: ["cli", "terminal", "automation", "developer-tools"],
  learning: ["learning", "tutorial", "education", "roadmap"],
  "game-dev": ["gamedev", "game-tools", "unity", "godot"],
};

export function normalizeProject(input = {}) {
  return {
    name: clean(input.name) || "Untitled Project",
    tagline: clean(input.tagline) || "一個專注解決單一痛點的開源工具。",
    audience: clean(input.audience) || "開源使用者",
    category: clean(input.category) || "developer-tool",
    features: splitLines(input.features).slice(0, 8),
    stack: splitComma(input.stack),
    demoUrl: clean(input.demoUrl),
    license: clean(input.license) || "MIT",
    install: clean(input.install) || "npm install",
    run: clean(input.run) || "npm run dev",
  };
}

export function buildLaunchKit(input) {
  const project = normalizeProject(input);
  const score = scoreProject(project);
  return {
    project,
    score,
    topics: suggestTopics(project),
    tips: suggestTips(project, score),
    readme: renderReadme(project, score),
    checklist: renderLaunchChecklist(project),
    issues: renderIssueTemplates(project),
    social: renderSocialPosts(project, score),
  };
}

export function scoreProject(project) {
  const hasDemo = Boolean(project.demoUrl);
  const featureCount = project.features.length;
  const stackCount = project.stack.length;
  const clarity = clamp(35 + project.name.length * 1.4 + project.tagline.length * 0.45 + featureCount * 7);
  const demo = clamp(hasDemo ? 92 : 35 + featureCount * 6);
  const maintain = clamp(35 + stackCount * 8 + (project.license ? 18 : 0) + (project.install ? 12 : 0) + (project.run ? 12 : 0));
  const share = clamp(30 + featureCount * 8 + (project.tagline.length > 36 ? 14 : 0) + (hasDemo ? 18 : 0));
  const total = Math.round((clarity * 0.32 + demo * 0.24 + maintain * 0.22 + share * 0.22));
  return { total, clarity: Math.round(clarity), demo: Math.round(demo), maintain: Math.round(maintain), share: Math.round(share) };
}

export function suggestTopics(project) {
  const base = categoryTopics[project.category] || categoryTopics["developer-tool"];
  const stackTopics = project.stack.map((item) => slugify(item)).filter(Boolean);
  const nameBits = project.name
    .split(/[\s-_]+/)
    .map((item) => slugify(item))
    .filter((item) => item.length > 2);
  return unique([...base, ...stackTopics, ...nameBits]).slice(0, 12);
}

export function suggestTips(project, score) {
  const tips = [];
  if (!project.demoUrl) tips.push("加入線上 Demo，讓訪客 10 秒內看懂專案價值。");
  if (project.features.length < 4) tips.push("README 至少列出 4 個具體功能，避免只寫抽象願景。");
  if (project.stack.length < 2) tips.push("補上技術棧，讓貢獻者知道進入門檻。");
  if (project.tagline.length < 28) tips.push("一句話說明可以更具體：寫出對象、痛點與結果。");
  if (score.maintain < 70) tips.push("補齊 CONTRIBUTING、SECURITY、CI，能提高專案可信度。");
  tips.push("README 首屏放 Demo、截圖、安裝方式與最小範例，降低收藏成本。");
  tips.push("開第一批 good first issue，讓路過的人知道可以從哪裡開始貢獻。");
  return unique(tips).slice(0, 7);
}

export function renderReadme(project, score) {
  const featureList = project.features.length
    ? project.features.map((feature) => `- ${feature}`).join("\n")
    : "- 以簡潔的介面完成核心工作流\n- 可在本機執行，不需要後端服務\n- 適合快速試用與二次開發";
  const stackLine = project.stack.length ? project.stack.join(" / ") : "Vanilla JavaScript";
  const demoBlock = project.demoUrl ? `[線上 Demo](${project.demoUrl})` : "線上 Demo 準備中";

  return `# ${project.name}

> ${project.tagline}

${badge("license", project.license, "2f855a")} ${badge("launch score", `${score.total}/100`, "2b6cb0")} ${badge("made for", encodeURIComponent(project.audience), "805ad5")}

${demoBlock}

## 為什麼做這個？

${project.name} 是為 **${project.audience}** 設計的工具。它把常見但容易散落在文件、腳本與腦中的流程收斂成一個更容易上手、分享與維護的開源專案。

## 功能亮點

${featureList}

## 快速開始

\`\`\`bash
${project.install}
${project.run}
\`\`\`

## 技術棧

${stackLine}

## 專案結構

\`\`\`text
.
├── src/              # 核心程式
├── tests/            # 自動化測試
├── docs/             # 截圖、設計紀錄與使用說明
└── .github/          # CI 與 Issue template
\`\`\`

## 適合誰？

- 想快速理解專案價值的 GitHub 訪客
- 想找可貢獻入口的新手開源貢獻者
- 想把工具包裝成可展示作品的開發者

## Roadmap

- [ ] 補上互動式 Demo 與使用截圖
- [ ] 加入更多範例設定
- [ ] 建立 good first issue 清單
- [ ] 補齊 GitHub Pages 自動部署

## 貢獻

歡迎開 issue 討論功能、回報 bug，或提交 PR。建議先從文件、範例或測試開始，這些改動最容易被快速 review。

## 授權

本專案使用 ${project.license} 授權。
`;
}

export function renderLaunchChecklist(project) {
  return `# ${project.name} Launch Checklist

## 必做

- [ ] README 首屏包含一句話說明、Demo、截圖與快速開始
- [ ] 加上 LICENSE、CONTRIBUTING、SECURITY
- [ ] 建立 GitHub Actions CI
- [ ] 補上至少 3 個 good first issue
- [ ] 設定 GitHub topics：${suggestTopics(project).join(", ")}

## 發布前檢查

- [ ] 全新 clone 後可以依 README 成功啟動
- [ ] Demo URL 可正常開啟
- [ ] 錯誤訊息清楚，不會只顯示 stack trace
- [ ] 文件中的指令和目前 package scripts 一致
- [ ] README 圖片使用相對路徑或穩定 URL

## 發布文案

- [ ] GitHub Discussions / Issues 預先準備常見問題
- [ ] 發布到 X、Threads、Reddit、Hacker News 或相關 Discord
- [ ] 發布後 24 小時內回覆 issue 與留言
`;
}

export function renderIssueTemplates(project) {
  return `# Issue Templates for ${project.name}

## Bug Report

### 發生什麼問題？

請清楚描述你看到的行為。

### 如何重現？

1.
2.
3.

### 預期行為

你原本期待它怎麼運作？

### 環境

- OS:
- Browser / Runtime:
- Version:

---

## Feature Request

### 你想解決什麼痛點？

請描述使用情境，而不只是一個按鈕或設定。

### 建議解法

如果你已經有想法，可以寫在這裡。

### 替代方案

目前有沒有 workaround？

---

## Good First Issue

### 任務

簡短描述一個新貢獻者可以完成的小改動。

### 可能修改的檔案

- README.md
- src/
- tests/

### 完成條件

- [ ] 有清楚說明
- [ ] 有測試或手動驗證方式
`;
}

export function renderSocialPosts(project, score) {
  const demo = project.demoUrl ? `\nDemo: ${project.demoUrl}` : "";
  return `# Social Posts

## 短版

我做了 ${project.name}：${project.tagline}

適合：${project.audience}${demo}

## GitHub 發布文

剛整理了一個新的開源專案：${project.name}

${project.tagline}

它主要想幫助 ${project.audience} 更快完成工作流，首版重點：

${project.features.map((item) => `- ${item}`).join("\n")}

Launch readiness score: ${score.total}/100

歡迎試用、開 issue 或給我一些方向。

## Reddit / Discord

I built ${project.name}, a small open-source project for ${project.audience}.

${project.tagline}

I would love feedback on the README, onboarding flow, and whether the project explains its value clearly enough.
`;
}

export function renderDownloadName(outputType, projectName) {
  const slug = slugify(projectName || "project") || "project";
  const names = {
    readme: "README.md",
    checklist: "LAUNCH_CHECKLIST.md",
    issues: "ISSUE_TEMPLATES.md",
    social: "SOCIAL_POSTS.md",
  };
  return `${slug}-${names[outputType] || "output.md"}`;
}

function badge(label, value, color) {
  return `![${label}](https://img.shields.io/badge/${encodeURIComponent(label)}-${encodeURIComponent(value)}-${color})`;
}

function clean(value) {
  return String(value ?? "").trim();
}

function splitLines(value) {
  return clean(value)
    .split(/\r?\n/)
    .map((item) => item.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
}

function splitComma(value) {
  return clean(value)
    .split(/[,，/]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function slugify(value) {
  return clean(value)
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

