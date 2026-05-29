import assert from "node:assert/strict";
import {
  buildLaunchKit,
  normalizeProject,
  parseGitHubRepoUrl,
  projectFromPackageJson,
  renderDownloadName,
  renderLaunchPack,
  sampleProject,
  scoreProject,
  suggestTopics,
} from "../src/generator.js";

const kit = buildLaunchKit(sampleProject);

assert.equal(kit.project.name, "PocketOps");
assert.ok(kit.readme.includes("# PocketOps"));
assert.ok(kit.readme.includes("## 快速開始"));
assert.ok(kit.checklist.includes("Launch Checklist"));
assert.ok(kit.bugTemplate.includes("Bug report"));
assert.ok(kit.featureTemplate.includes("Feature request"));
assert.ok(kit.goodFirstTemplate.includes("Good first issue"));
assert.ok(kit.contributing.includes("Contributing"));
assert.ok(kit.security.includes("Security Policy"));
assert.ok(kit.ci.includes("name: CI"));
assert.ok(kit.social.includes("Social Posts"));
assert.equal(kit.files.length, 9);

assert.ok(kit.score.total >= 70);
assert.ok(kit.score.clarity <= 100);
assert.ok(kit.score.demo <= 100);

assert.deepEqual(normalizeProject({ features: "- A\n* B\nC" }).features, ["A", "B", "C"]);
assert.ok(suggestTopics({ ...kit.project, stack: ["TypeScript", "SQLite"] }).includes("typescript"));
assert.equal(renderDownloadName("readme", "Hello Tool"), "hello-tool-README.md");
assert.deepEqual(parseGitHubRepoUrl("https://github.com/Persids-py/repospark"), {
  owner: "Persids-py",
  repo: "repospark",
});
assert.deepEqual(parseGitHubRepoUrl("github.com/Persids-py/repospark.git"), {
  owner: "Persids-py",
  repo: "repospark",
});
assert.deepEqual(parseGitHubRepoUrl("https://github.com/Persids-py/repospark/tree/main/src"), {
  owner: "Persids-py",
  repo: "repospark",
});
assert.deepEqual(parseGitHubRepoUrl("Persids-py/repospark"), {
  owner: "Persids-py",
  repo: "repospark",
});
assert.ok(renderLaunchPack(kit).includes("README.md"));

const english = buildLaunchKit({ ...sampleProject, language: "en", template: "library" });
assert.ok(english.readme.includes("## Quick Start"));

const fromPackage = projectFromPackageJson({
  name: "demo-package",
  description: "Demo package",
  license: "Apache-2.0",
  keywords: ["github", "readme"],
  dependencies: { react: "^19.0.0", vite: "^7.0.0" },
});
assert.equal(fromPackage.name, "demo-package");
assert.ok(fromPackage.stack.includes("React"));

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
