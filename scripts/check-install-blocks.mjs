// Checks that README.md and every docs page copy their install commands
// verbatim from .agents/install-block.md: the plugin blocks in the README,
// and in docs/<bucket>/<skill>.md the one-skill block for that skill only.
import { readFileSync, readdirSync } from "node:fs";
import { basename, join, relative } from "node:path";

const root = process.argv[2] ?? new URL("..", import.meta.url).pathname;
const source = ".agents/install-block.md";
const read = (path) => readFileSync(join(root, path), "utf8");

const blocks = Object.fromEntries(
  [...read(source).matchAll(/<canonical-block name="([^"]+)">\n\n([\s\S]*?)\n\n<\/canonical-block>/g)].map(
    ([, name, body]) => [name, body],
  ),
);
const failures = [];
for (const name of ["claude-code", "codex", "copilot", "skills-sh", "one-skill"]) {
  if (!blocks[name]) {
    console.error(`${source}: no canonical block named "${name}"`);
    process.exit(1);
  }
}

const readme = read("README.md");
for (const name of ["claude-code", "codex", "copilot", "skills-sh"]) {
  if (!readme.includes(blocks[name])) {
    failures.push(`README.md: missing the "${name}" block from ${source}; copy it verbatim`);
  }
}

const pluginInstall = /^\s*(claude|codex|copilot) plugin /m;
for (const bucket of readdirSync(join(root, "docs"), { withFileTypes: true })) {
  if (!bucket.isDirectory()) continue;
  for (const file of readdirSync(join(root, "docs", bucket.name))) {
    if (!file.endsWith(".md")) continue;
    const path = join("docs", bucket.name, file);
    const text = read(path);
    const expected = blocks["one-skill"].replaceAll("<skill-name>", basename(file, ".md"));
    if (!text.includes(expected)) {
      failures.push(`${path}: install only this skill; copy the "one-skill" block from ${source} with <skill-name> = ${basename(file, ".md")}`);
    }
    if (pluginInstall.test(text)) {
      failures.push(`${path}: a docs page installs one skill, not the plugin; the plugin install belongs in README.md`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Install blocks match .agents/install-block.md.");
