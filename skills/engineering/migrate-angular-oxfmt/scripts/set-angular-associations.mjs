#!/usr/bin/env node
// Points oxfmt's `angular-html` association at the templates of every project in
// angular.json: `<sourceRoot>/app/**/*.html` for applications and
// `<sourceRoot>/lib/**/*.html` for libraries. Replaces any existing
// `angular-html` entry, so it is safe to rerun. Prints `.html` files under a
// sourceRoot that the association does not cover, other than an index page.
//
// Usage: node set-angular-associations.mjs [workspace-dir]
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, posix, relative, sep } from "node:path";

const workspace = process.argv[2] ?? ".";
const angularJson = JSON.parse(readFileSync(join(workspace, "angular.json"), "utf8"));
const configPath = join(workspace, ".oxfmtrc.json");
if (!existsSync(configPath)) {
  console.error(`${configPath} not found. Run \`oxfmt --migrate=prettier\` or \`oxfmt --init\` first.`);
  process.exit(1);
}
const config = JSON.parse(readFileSync(configPath, "utf8"));

const globs = [];
const uncovered = [];
for (const [name, project] of Object.entries(angularJson.projects ?? {})) {
  const sourceRoot = project.sourceRoot ?? posix.join(project.root ?? "", "src");
  const templateDir = posix.join(sourceRoot, project.projectType === "library" ? "lib" : "app");
  globs.push(`${templateDir}/**/*.html`);
  for (const file of htmlFiles(join(workspace, sourceRoot))) {
    const path = relative(workspace, file).split(sep).join("/");
    if (!path.startsWith(`${templateDir}/`) && !path.endsWith("/index.html")) {
      uncovered.push(`${name}: ${path}`);
    }
  }
}

config.associations = [
  ...(config.associations ?? []).filter((entry) => entry.language !== "angular-html"),
  { files: globs, language: "angular-html" },
];
writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
console.log(`angular-html: ${globs.join(", ")}`);
if (uncovered.length > 0) {
  console.log("Not covered (add to `files` if these are Angular templates):");
  for (const line of uncovered) console.log(`  ${line}`);
}

function* htmlFiles(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}
