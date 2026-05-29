import {
  buildLaunchKit,
  outputFileLabel,
  parseGitHubRepoUrl,
  projectFromPackageJson,
  renderDownloadName,
  renderLaunchPack,
  sampleProject,
} from "./generator.js";

const fields = {
  name: document.querySelector("#name"),
  tagline: document.querySelector("#tagline"),
  audience: document.querySelector("#audience"),
  category: document.querySelector("#category"),
  language: document.querySelector("#language"),
  template: document.querySelector("#template"),
  features: document.querySelector("#features"),
  stack: document.querySelector("#stack"),
  demoUrl: document.querySelector("#demoUrl"),
  repoUrl: document.querySelector("#repoUrl"),
  license: document.querySelector("#license"),
  install: document.querySelector("#install"),
  run: document.querySelector("#run"),
};

const outputText = document.querySelector("#outputText");
const outputName = document.querySelector("#outputName");
const scoreLabel = document.querySelector("#scoreLabel");
const projectJson = document.querySelector("#projectJson");
const subtitle = document.querySelector(".topbar p");
const quickRepoUrl = document.querySelector("#quickRepoUrl");
const packageInput = document.querySelector("#packageInput");
const bannerCanvas = document.querySelector("#bannerCanvas");
const bannerCtx = bannerCanvas.getContext("2d");
const activeToolState = {
  outputType: "readme",
};

loadProject(readLocalProject() || sampleProject);

for (const field of Object.values(fields)) {
  field.addEventListener("input", () => {
    writeLocalProject(readForm());
    update();
  });
}

for (const tab of document.querySelectorAll(".tab")) {
  tab.addEventListener("click", () => {
    activeToolState.outputType = tab.dataset.output;
    update();
  });
}

for (const button of document.querySelectorAll(".tab")) {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((item) => {
      item.classList.toggle("active", item === button);
    });
  });
}

document.querySelector("#loadSampleBtn").addEventListener("click", () => {
  loadProject(sampleProject);
  setStatus("範例已載入");
});

document.querySelector("#copyOutputBtn").addEventListener("click", async () => {
  await copyText(outputText.value);
  setStatus("已複製目前輸出");
});

document.querySelector("#copyBtn").addEventListener("click", async () => {
  await copyText(JSON.stringify(readForm(), null, 2));
  setStatus("已複製專案 JSON");
});

document.querySelector("#copyBannerBtn").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "repospark-social-preview.png";
  link.href = bannerCanvas.toDataURL("image/png");
  link.click();
  setStatus("封面圖已下載");
});

document.querySelector("#downloadBtn").addEventListener("click", () => {
  const kit = buildLaunchKit(readForm());
  downloadText(
    outputText.value,
    renderDownloadName(activeToolState.outputType, kit.project.name),
    "text/markdown",
  );
});

document.querySelector("#downloadPackBtn").addEventListener("click", () => {
  const kit = buildLaunchKit(readForm());
  downloadText(renderLaunchPack(kit), `${slugFileName(kit.project.name)}-launch-pack.json`, "application/json");
  setStatus("Launch Pack 已下載");
});

document.querySelector("#newBtn").addEventListener("click", () => {
  loadProject({
    name: "",
    tagline: "",
    audience: "",
    category: "developer-tool",
    language: "zh-Hant",
    template: "tool",
    features: "",
    stack: "",
    demoUrl: "",
    repoUrl: "",
    license: "MIT",
    install: "npm install",
    run: "npm run dev",
  });
  setStatus("已建立空白專案");
});

document.querySelector("#importBtn").addEventListener("click", async () => {
  const pasted = window.prompt("貼上 RepoSpark 專案 JSON");
  if (!pasted) return;
  try {
    loadProject(JSON.parse(pasted));
    setStatus("專案 JSON 已匯入");
  } catch {
    setStatus("JSON 格式無法讀取");
  }
});

document.querySelector("#quickAnalyzeBtn").addEventListener("click", () => {
  analyzeGitHubUrl(quickRepoUrl.value);
});

quickRepoUrl.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    analyzeGitHubUrl(quickRepoUrl.value);
  }
});

quickRepoUrl.addEventListener("paste", () => {
  window.setTimeout(() => analyzeGitHubUrl(quickRepoUrl.value), 60);
});

document.querySelector("#importPackageBtn").addEventListener("click", () => {
  packageInput.click();
});

packageInput.addEventListener("change", async () => {
  const file = packageInput.files?.[0];
  if (!file) return;
  try {
    const nextProject = projectFromPackageJson(await file.text(), readForm());
    loadProject(nextProject);
    setStatus("已讀取 package.json");
  } catch {
    setStatus("package.json 無法讀取");
  } finally {
    packageInput.value = "";
  }
});

document.querySelector("#analyzeRepoBtn").addEventListener("click", () => {
  analyzeGitHubUrl(fields.repoUrl.value);
});

async function analyzeGitHubUrl(value) {
  const parsed = parseGitHubRepoUrl(value);
  if (!parsed) {
    setStatus("請貼上 GitHub repo URL");
    return;
  }
  setStatus("分析 GitHub 中");
  try {
    const nextProject = await hydrateFromGitHub(parsed, readForm());
    loadProject(nextProject);
    quickRepoUrl.value = nextProject.repoUrl;
    setStatus("GitHub 分析完成");
  } catch {
    setStatus("GitHub 讀取失敗");
  }
}

update();

function update() {
  const kit = buildLaunchKit(readForm());
  const output = kit[activeToolState.outputType] || kit.readme;
  outputText.value = output;
  projectJson.value = JSON.stringify(kit.project, null, 2);
  outputName.textContent = outputFileLabel(activeToolState.outputType);
  scoreLabel.textContent = kit.score.total;
  subtitle.textContent = `${kit.project.name} · ${kit.score.total}/100 launch readiness`;
  updateMeters(kit.score);
  updateTips(kit.tips);
  updateTopics(kit.topics);
  drawBanner(kit);
}

function loadProject(project) {
  for (const [key, field] of Object.entries(fields)) {
    const value = project[key] ?? sampleProject[key] ?? "";
    field.value = Array.isArray(value) ? value.join(key === "features" ? "\n" : ", ") : value;
  }
  writeLocalProject(readForm());
  update();
}

function readForm() {
  return Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]));
}

function updateMeters(score) {
  document.querySelector("#clarityMeter").value = score.clarity;
  document.querySelector("#demoMeter").value = score.demo;
  document.querySelector("#maintainMeter").value = score.maintain;
  document.querySelector("#shareMeter").value = score.share;
}

function updateTips(tips) {
  document.querySelector("#tipCount").textContent = tips.length;
  document.querySelector("#tipsList").innerHTML = tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join("");
}

function updateTopics(topics) {
  document.querySelector("#topicsList").innerHTML = topics
    .map((topic) => `<button type="button" data-topic="${escapeAttr(topic)}">${escapeHtml(topic)}</button>`)
    .join("");
  for (const button of document.querySelectorAll("[data-topic]")) {
    button.addEventListener("click", async () => {
      await copyText(button.dataset.topic);
      setStatus(`已複製 topic: ${button.dataset.topic}`);
    });
  }
}

function drawBanner(kit) {
  const { project, score } = kit;
  const width = bannerCanvas.width;
  const height = bannerCanvas.height;
  bannerCtx.clearRect(0, 0, width, height);

  const gradient = bannerCtx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#f8fbff");
  gradient.addColorStop(0.55, "#edf7f1");
  gradient.addColorStop(1, "#fff6e6");
  bannerCtx.fillStyle = gradient;
  bannerCtx.fillRect(0, 0, width, height);

  bannerCtx.fillStyle = "#172033";
  bannerCtx.font = "700 72px system-ui, sans-serif";
  bannerCtx.fillText(project.name, 72, 130);

  bannerCtx.font = "400 34px system-ui, sans-serif";
  wrapText(project.tagline, 72, 190, 760, 46);

  drawScoreGauge(900, 92, score.total);
  drawPill(72, 360, project.category.replace("-", " "));
  drawPill(272, 360, project.license);
  drawPill(420, 360, `${project.stack.length || 1} stack items`);

  bannerCtx.strokeStyle = "#172033";
  bannerCtx.lineWidth = 3;
  bannerCtx.strokeRect(70, 70, width - 140, height - 140);
  bannerCtx.fillStyle = "#2563eb";
  bannerCtx.fillRect(70, 430, width - 140, 18);
  bannerCtx.fillStyle = "#10b981";
  bannerCtx.fillRect(70, 448, (width - 140) * (score.total / 100), 18);
}

function drawScoreGauge(x, y, score) {
  bannerCtx.fillStyle = "#172033";
  bannerCtx.font = "700 92px system-ui, sans-serif";
  bannerCtx.fillText(String(score), x, y + 90);
  bannerCtx.font = "600 24px system-ui, sans-serif";
  bannerCtx.fillText("Launch Score", x + 4, y + 126);
  bannerCtx.strokeStyle = "#10b981";
  bannerCtx.lineWidth = 18;
  bannerCtx.beginPath();
  bannerCtx.arc(x + 72, y + 66, 98, Math.PI * 0.85, Math.PI * (0.85 + 1.3 * score / 100));
  bannerCtx.stroke();
}

function drawPill(x, y, text) {
  bannerCtx.fillStyle = "#ffffff";
  bannerCtx.strokeStyle = "#c7d2fe";
  bannerCtx.lineWidth = 2;
  bannerCtx.beginPath();
  bannerCtx.roundRect(x, y, 180, 54, 10);
  bannerCtx.fill();
  bannerCtx.stroke();
  bannerCtx.fillStyle = "#172033";
  bannerCtx.font = "600 22px system-ui, sans-serif";
  bannerCtx.fillText(text, x + 20, y + 35);
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const chars = [...text];
  let line = "";
  for (const char of chars) {
    const testLine = line + char;
    if (bannerCtx.measureText(testLine).width > maxWidth && line) {
      bannerCtx.fillText(line, x, y);
      line = char;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  bannerCtx.fillText(line, x, y);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    outputText.select();
    document.execCommand("copy");
  }
}

function downloadText(text, filename, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function hydrateFromGitHub({ owner, repo }, current) {
  const headers = { Accept: "application/vnd.github+json" };
  const repoResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
  if (!repoResponse.ok) throw new Error("repo fetch failed");
  const repoData = await repoResponse.json();
  const [languages, repoTopics] = await Promise.all([
    fetchJson(`https://api.github.com/repos/${owner}/${repo}/languages`, headers).catch(() => ({})),
    fetchJson(`https://api.github.com/repos/${owner}/${repo}/topics`, headers).catch(() => ({ names: [] })),
  ]);
  const languageStack = Object.keys(languages).slice(0, 5);
  const topicFeatures = (repoTopics.names || []).slice(0, 5).map((topic) => `支援 ${topic} 相關工作流`).join("\n");
  const next = {
    ...current,
    name: repoData.name || repo,
    tagline: repoData.description || current.tagline || "",
    demoUrl: repoData.homepage || current.demoUrl || "",
    repoUrl: repoData.html_url || `https://github.com/${owner}/${repo}`,
    audience: current.audience || "GitHub 開源使用者",
    license: repoData.license?.spdx_id || current.license || "MIT",
    features: topicFeatures || current.features,
    stack: languageStack.join(", ") || current.stack,
  };

  try {
    const packageResponse = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/package.json`);
    if (packageResponse.ok) return projectFromPackageJson(await packageResponse.text(), next);
  } catch {
    return next;
  }
  return next;
}

async function fetchJson(url, headers) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`fetch failed: ${url}`);
  return response.json();
}

function slugFileName(value) {
  return String(value || "project")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "") || "project";
}

function setStatus(message) {
  const statusElement = document.querySelector("#statusText");
  if (!statusElement) return;
  statusElement.textContent = message;
  window.setTimeout(() => {
    statusElement.textContent = "Ready";
  }, 1400);
}

function readLocalProject() {
  try {
    return JSON.parse(localStorage.getItem("repospark-project"));
  } catch {
    return null;
  }
}

function writeLocalProject(project) {
  localStorage.setItem("repospark-project", JSON.stringify(project));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;",
  })[char]);
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, "&quot;");
}
