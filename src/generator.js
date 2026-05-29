export const sampleProject = {
  name: "PocketOps",
  tagline: "一個給獨立開發者使用的本機工作流控制台，集中管理腳本、環境變數與發布檢查。",
  audience: "獨立開發者、小型產品團隊、開源維護者",
  category: "developer-tool",
  language: "zh-Hant",
  template: "tool",
  features:
    "不用登入，所有資料保存在本機\n一鍵執行常用 npm / Python / Docker 指令\n發布前自動檢查 README、license、測試與環境變數\n可匯出團隊共享的 workspace preset",
  stack: "TypeScript, Tauri, SQLite, React",
  demoUrl: "https://example.com/demo",
  repoUrl: "https://github.com/example/pocketops",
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

const outputLabels = {
  readme: "README.md",
  checklist: "LAUNCH_CHECKLIST.md",
  contributing: "CONTRIBUTING.md",
  security: "SECURITY.md",
  bugTemplate: ".github/ISSUE_TEMPLATE/bug_report.md",
  featureTemplate: ".github/ISSUE_TEMPLATE/feature_request.md",
  goodFirstTemplate: ".github/ISSUE_TEMPLATE/good_first_issue.md",
  social: "SOCIAL_POSTS.md",
  ci: ".github/workflows/ci.yml",
};

const copy = {
  "zh-Hant": {
    why: "為什麼做這個？",
    features: "功能亮點",
    quickStart: "快速開始",
    stack: "技術棧",
    roadmap: "Roadmap",
    contribute: "貢獻",
    license: "授權",
    demo: "線上 Demo",
    pendingDemo: "線上 Demo 準備中",
    forWho: "適合誰？",
  },
  en: {
    why: "Why this exists",
    features: "Highlights",
    quickStart: "Quick Start",
    stack: "Tech Stack",
    roadmap: "Roadmap",
    contribute: "Contributing",
    license: "License",
    demo: "Live Demo",
    pendingDemo: "Live demo coming soon",
    forWho: "Who is it for?",
  },
  ja: {
    why: "なぜ作ったのか",
    features: "主な機能",
    quickStart: "クイックスタート",
    stack: "技術スタック",
    roadmap: "ロードマップ",
    contribute: "コントリビュート",
    license: "ライセンス",
    demo: "ライブデモ",
    pendingDemo: "ライブデモ準備中",
    forWho: "対象ユーザー",
  },
};

export function normalizeProject(input = {}) {
  return {
    name: clean(input.name) || "Untitled Project",
    tagline: clean(input.tagline) || "一個專注解決單一痛點的開源工具。",
    audience: clean(input.audience) || "開源使用者",
    category: clean(input.category) || "developer-tool",
    language: copy[clean(input.language)] ? clean(input.language) : "zh-Hant",
    template: ["tool", "library", "awesome", "desktop"].includes(clean(input.template)) ? clean(input.template) : "tool",
    features: splitLines(input.features).slice(0, 8),
    stack: splitComma(input.stack),
    demoUrl: clean(input.demoUrl),
    repoUrl: clean(input.repoUrl),
    license: clean(input.license) || "MIT",
    install: clean(input.install) || "npm install",
    run: clean(input.run) || "npm run dev",
  };
}

export function buildLaunchKit(input) {
  const project = normalizeProject(input);
  const score = scoreProject(project);
  const topics = suggestTopics(project);
  const tips = suggestTips(project, score);
  const files = renderLaunchFiles(project, score, topics);
  return {
    project,
    score,
    topics,
    tips,
    ...files,
    files: buildFileManifest(files),
  };
}

export function scoreProject(project) {
  const hasDemo = Boolean(project.demoUrl);
  const hasRepo = Boolean(project.repoUrl);
  const featureCount = project.features.length;
  const stackCount = project.stack.length;
  const clarity = clamp(35 + project.name.length * 1.4 + project.tagline.length * 0.45 + featureCount * 7);
  const demo = clamp((hasDemo ? 80 : 30) + (hasRepo ? 12 : 0) + featureCount * 3);
  const maintain = clamp(35 + stackCount * 8 + (project.license ? 18 : 0) + (project.install ? 12 : 0) + (project.run ? 12 : 0));
  const share = clamp(30 + featureCount * 8 + (project.tagline.length > 36 ? 14 : 0) + (hasDemo ? 18 : 0) + (hasRepo ? 8 : 0));
  const total = Math.round(clarity * 0.32 + demo * 0.24 + maintain * 0.22 + share * 0.22);
  return { total, clarity: Math.round(clarity), demo: Math.round(demo), maintain: Math.round(maintain), share: Math.round(share) };
}

export function suggestTopics(project) {
  const base = categoryTopics[project.category] || categoryTopics["developer-tool"];
  const templateTopics = project.template === "desktop" ? ["desktop-app"] : project.template === "library" ? ["library"] : [];
  const stackTopics = project.stack.map((item) => slugify(item)).filter(Boolean);
  const nameBits = project.name
    .split(/[\s-_]+/)
    .map((item) => slugify(item))
    .filter((item) => item.length > 2);
  return unique([...base, ...templateTopics, ...stackTopics, ...nameBits]).slice(0, 12);
}

export function suggestTips(project, score) {
  const tips = [];
  if (!project.demoUrl) tips.push("加入線上 Demo，讓訪客 10 秒內看懂專案價值。");
  if (!project.repoUrl) tips.push("補上 GitHub Repo URL，RepoSpark 可以更完整分析專案健康度。");
  if (project.features.length < 4) tips.push("README 至少列出 4 個具體功能，避免只寫抽象願景。");
  if (project.stack.length < 2) tips.push("補上技術棧，讓貢獻者知道進入門檻。");
  if (project.tagline.length < 28) tips.push("一句話說明可以更具體：寫出對象、痛點與結果。");
  if (score.maintain < 70) tips.push("補齊 CONTRIBUTING、SECURITY、CI，能提高專案可信度。");
  tips.push("README 首屏放 Demo、截圖、安裝方式與最小範例，降低收藏成本。");
  tips.push("開第一批 good first issue，讓路過的人知道可以從哪裡開始貢獻。");
  return unique(tips).slice(0, 8);
}

export function renderLaunchFiles(project, score, topics = suggestTopics(project)) {
  return {
    readme: renderReadme(project, score),
    checklist: renderLaunchChecklist(project, topics),
    contributing: renderContributing(project),
    security: renderSecurity(project),
    bugTemplate: renderBugTemplate(project),
    featureTemplate: renderFeatureTemplate(project),
    goodFirstTemplate: renderGoodFirstTemplate(project),
    social: renderSocialPosts(project, score),
    ci: renderCi(project),
  };
}

export function renderReadme(project, score) {
  const t = copy[project.language] || copy["zh-Hant"];
  const featureList = project.features.length
    ? project.features.map((feature) => `- ${feature}`).join("\n")
    : "- 以簡潔的介面完成核心工作流\n- 可在本機執行，不需要後端服務\n- 適合快速試用與二次開發";
  const stackLine = project.stack.length ? project.stack.join(" / ") : "Vanilla JavaScript";
  const demoBlock = project.demoUrl ? `[${t.demo}](${project.demoUrl})` : t.pendingDemo;
  const templateNote = renderTemplateNote(project);

  if (project.language === "en") {
    return `# ${project.name}

> ${project.tagline}

${badge("license", project.license, "2f855a")} ${badge("launch score", `${score.total}/100`, "2b6cb0")} ${badge("made for", project.audience, "805ad5")}

${demoBlock}

${templateNote}

## ${t.why}

${project.name} is built for **${project.audience}**. It turns a common workflow into a clearer open-source project that is easier to try, explain, and maintain.

## ${t.features}

${featureList}

## ${t.quickStart}

\`\`\`bash
${project.install}
${project.run}
\`\`\`

## ${t.stack}

${stackLine}

## ${t.roadmap}

- [ ] Add screenshots and a live demo
- [ ] Add more examples
- [ ] Create good first issues
- [ ] Enable GitHub Pages deployment

## ${t.contribute}

Issues and pull requests are welcome. Documentation, examples, and tests are great first contributions.

## ${t.license}

${project.license}
`;
  }

  if (project.language === "ja") {
    return `# ${project.name}

> ${project.tagline}

${badge("license", project.license, "2f855a")} ${badge("launch score", `${score.total}/100`, "2b6cb0")} ${badge("made for", project.audience, "805ad5")}

${demoBlock}

${templateNote}

## ${t.why}

${project.name} は **${project.audience}** のためのオープンソースプロジェクトです。価値を素早く伝え、試しやすく、継続的にメンテナンスしやすくすることを目指しています。

## ${t.features}

${featureList}

## ${t.quickStart}

\`\`\`bash
${project.install}
${project.run}
\`\`\`

## ${t.stack}

${stackLine}

## ${t.roadmap}

- [ ] デモとスクリーンショットを追加
- [ ] サンプル設定を追加
- [ ] good first issue を作成
- [ ] GitHub Pages の自動デプロイを設定

## ${t.contribute}

Issue や Pull Request を歓迎します。最初の貢献にはドキュメント、サンプル、テストがおすすめです。

## ${t.license}

${project.license}
`;
  }

  return `# ${project.name}

> ${project.tagline}

${badge("license", project.license, "2f855a")} ${badge("launch score", `${score.total}/100`, "2b6cb0")} ${badge("made for", project.audience, "805ad5")}

${demoBlock}

${templateNote}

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

export function renderLaunchChecklist(project, topics) {
  return `# ${project.name} Launch Checklist

## 必做

- [ ] README 首屏包含一句話說明、Demo、截圖與快速開始
- [ ] 加上 LICENSE、CONTRIBUTING、SECURITY
- [ ] 建立 GitHub Actions CI
- [ ] 補上至少 3 個 good first issue
- [ ] 設定 GitHub topics：${topics.join(", ")}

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

export function renderContributing(project) {
  return `# Contributing to ${project.name}

感謝你願意改善這個專案。

## 開發流程

\`\`\`bash
${project.install}
${project.run}
\`\`\`

## Pull Request 原則

- 保持改動範圍小而清楚。
- 如果修改核心邏輯，請補測試或手動驗證方式。
- 文件、範例、錯字修正都很歡迎。
- 開 PR 前請確認 README 的指令仍然可用。

## 適合新手的貢獻

- 改善 README 範例
- 補 screenshots 或 demo GIF
- 新增 good first issue
- 改善錯誤訊息
`;
}

export function renderSecurity(project) {
  return `# Security Policy

${project.name} 歡迎負責任的安全回報。

## 回報方式

請避免在公開 issue 中貼出可直接濫用的細節。你可以先開一個簡短 issue 說明影響範圍，或透過維護者提供的私人管道聯絡。

## 建議內容

- 受影響版本
- 重現步驟
- 可能影響
- 建議修補方向
`;
}

export function renderBugTemplate(project) {
  return `---
name: Bug report
about: 回報 ${project.name} 的錯誤
labels: bug
---

## 發生什麼問題？

請清楚描述你看到的行為。

## 如何重現？

1.
2.
3.

## 預期行為

你原本期待它怎麼運作？

## 環境

- OS:
- Browser / Runtime:
- Version:
`;
}

export function renderFeatureTemplate(project) {
  return `---
name: Feature request
about: 建議 ${project.name} 的新功能
labels: enhancement
---

## 你想解決什麼痛點？

請描述使用情境，而不只是一個按鈕或設定。

## 建議解法

如果你已經有想法，可以寫在這裡。

## 替代方案

目前有沒有 workaround？
`;
}

export function renderGoodFirstTemplate(project) {
  return `---
name: Good first issue
about: 適合第一次貢獻 ${project.name} 的小任務
labels: good first issue
---

## 任務

簡短描述一個新貢獻者可以完成的小改動。

## 可能修改的檔案

- README.md
- src/
- tests/

## 完成條件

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

export function renderCi(project) {
  const usesNode = project.stack.some((item) => /node|javascript|typescript|react|vue|svelte|next/i.test(item));
  if (!usesNode) {
    return `name: CI

on:
  push:
    branches: ["main"]
  pull_request:
    branches: ["main"]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: echo "Add ${project.name} checks here"
`;
  }

  return `name: CI

on:
  push:
    branches: ["main"]
  pull_request:
    branches: ["main"]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm install
      - run: npm test --if-present
`;
}

export function parseGitHubRepoUrl(value) {
  const text = clean(value);
  const match = text.match(/^(?:https?:\/\/)?github\.com\/([^/\s#?]+)\/([^/\s#?]+)(?:\/(?:tree|blob|issues|pull|releases|wiki|discussions)\/.*)?\/?$/i);
  if (match) return { owner: match[1], repo: match[2].replace(/\.git$/i, "") };
  const shorthand = text.match(/^([^/\s#?]+)\/([^/\s#?]+)$/);
  if (shorthand) return { owner: shorthand[1], repo: shorthand[2].replace(/\.git$/i, "") };
  return null;
}

export function projectFromPackageJson(packageJson, current = {}) {
  const pkg = typeof packageJson === "string" ? JSON.parse(packageJson) : packageJson;
  const scripts = pkg.scripts || {};
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const stack = inferStackFromDependencies(deps);
  const featureDraft = keywordsToFeatures(pkg.keywords || []);
  return normalizeProject({
    ...current,
    name: pkg.name || current.name || "",
    tagline: pkg.description || current.tagline || "",
    features: featureDraft || current.features || "",
    stack: stack.join(", ") || current.stack || "",
    license: pkg.license || current.license || "MIT",
    install: current.install || "npm install",
    run: current.run || (scripts.dev ? "npm run dev" : scripts.start ? "npm start" : "npm test"),
  });
}

export function buildFileManifest(files) {
  return Object.entries(outputLabels).map(([key, path]) => ({
    path,
    content: files[key] || "",
  }));
}

export function renderLaunchPack(kit) {
  return JSON.stringify(
    {
      schemaVersion: "1.0",
      generatedBy: "RepoSpark",
      project: kit.project,
      files: kit.files,
    },
    null,
    2,
  );
}

export function renderDownloadName(outputType, projectName) {
  const slug = slugify(projectName || "project") || "project";
  const names = {
    readme: "README.md",
    checklist: "LAUNCH_CHECKLIST.md",
    contributing: "CONTRIBUTING.md",
    security: "SECURITY.md",
    bugTemplate: "bug_report.md",
    featureTemplate: "feature_request.md",
    goodFirstTemplate: "good_first_issue.md",
    social: "SOCIAL_POSTS.md",
    ci: "ci.yml",
  };
  return `${slug}-${names[outputType] || "output.md"}`;
}

export function outputFileLabel(type) {
  return outputLabels[type] || "README.md";
}

function renderTemplateNote(project) {
  const notes = {
    tool: "這份 README 採用工具型專案模板，重點放在 Demo、快速開始與實際工作流。",
    library: "這份 README 採用函式庫模板，建議補上 API 範例、版本相容性與最小使用片段。",
    awesome: "這份 README 採用資源清單模板，建議維持分類清楚、收錄標準一致。",
    desktop: "這份 README 採用桌面軟體模板，建議補上安裝包、截圖、離線能力與系統需求。",
  };
  return `> ${notes[project.template] || notes.tool}`;
}

function inferStackFromDependencies(deps) {
  const names = Object.keys(deps);
  const stack = [];
  if (names.some((name) => /react/i.test(name))) stack.push("React");
  if (names.some((name) => /vue/i.test(name))) stack.push("Vue");
  if (names.some((name) => /svelte/i.test(name))) stack.push("Svelte");
  if (names.some((name) => /vite/i.test(name))) stack.push("Vite");
  if (names.some((name) => /typescript|tsx/i.test(name))) stack.push("TypeScript");
  if (names.some((name) => /tauri/i.test(name))) stack.push("Tauri");
  if (names.some((name) => /electron/i.test(name))) stack.push("Electron");
  if (!stack.length) stack.push("JavaScript");
  return stack;
}

function keywordsToFeatures(keywords) {
  return keywords.slice(0, 5).map((keyword) => `支援 ${keyword} 相關工作流`).join("\n");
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
