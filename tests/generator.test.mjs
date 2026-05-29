import assert from "node:assert/strict";
import {
  buildLaunchKit,
  normalizeProject,
  renderDownloadName,
  sampleProject,
  scoreProject,
  suggestTopics,
} from "../src/generator.js";

const kit = buildLaunchKit(sampleProject);

assert.equal(kit.project.name, "PocketOps");
assert.ok(kit.readme.includes("# PocketOps"));
assert.ok(kit.readme.includes("## 快速開始"));
assert.ok(kit.checklist.includes("Launch Checklist"));
assert.ok(kit.issues.includes("Bug Report"));
assert.ok(kit.social.includes("Social Posts"));

assert.ok(kit.score.total >= 70);
assert.ok(kit.score.clarity <= 100);
assert.ok(kit.score.demo <= 100);

assert.deepEqual(normalizeProject({ features: "- A\n* B\nC" }).features, ["A", "B", "C"]);
assert.ok(suggestTopics({ ...kit.project, stack: ["TypeScript", "SQLite"] }).includes("typescript"));
assert.equal(renderDownloadName("readme", "Hello Tool"), "hello-tool-README.md");

const weakScore = scoreProject(
  normalizeProject({
    name: "X",
    tagline: "tool",
    features: "",
    stack: "",
    demoUrl: "",
  }),
);
assert.ok(weakScore.total < kit.score.total);

console.log("generator tests ok");

