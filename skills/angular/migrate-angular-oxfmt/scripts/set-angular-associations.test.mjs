import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

const script = new URL("./set-angular-associations.mjs", import.meta.url).pathname;

function workspace(files) {
  const dir = mkdtempSync(join(tmpdir(), "assoc-"));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof content === "string" ? content : JSON.stringify(content));
  }
  return dir;
}

function run(dir) {
  const out = execFileSync("node", [script, dir], { encoding: "utf8" });
  return { out, config: JSON.parse(readFileSync(join(dir, ".oxfmtrc.json"), "utf8")) };
}

test("single application: replaces the migrated *.html association with src/app", () => {
  const dir = workspace({
    "angular.json": { projects: { app: { projectType: "application", root: "", sourceRoot: "src" } } },
    ".oxfmtrc.json": {
      printWidth: 100,
      associations: [{ files: ["*.html"], language: "angular-html" }],
    },
    "src/index.html": "",
    "src/app/app.html": "",
  });
  const { out, config } = run(dir);
  assert.deepEqual(config.associations, [{ files: ["src/app/**/*.html"], language: "angular-html" }]);
  assert.equal(config.printWidth, 100);
  assert.doesNotMatch(out, /Not covered/);
});

test("workspace with an application and a library; keeps other associations; reruns idempotently", () => {
  const dir = workspace({
    "angular.json": {
      projects: {
        shop: { projectType: "application", root: "projects/shop", sourceRoot: "projects/shop/src" },
        ui: { projectType: "library", root: "projects/ui", sourceRoot: "projects/ui" },
      },
    },
    ".oxfmtrc.json": { associations: [{ files: ["*.wxml"], language: "html" }] },
    "projects/shop/src/app/shop.html": "",
    "projects/shop/src/static/terms.html": "",
    "projects/ui/src/lib/ui.html": "",
  });
  run(dir);
  const { out, config } = run(dir);
  assert.deepEqual(config.associations, [
    { files: ["*.wxml"], language: "html" },
    {
      files: ["projects/shop/src/app/**/*.html", "projects/ui/src/lib/**/*.html"],
      language: "angular-html",
    },
  ]);
  assert.match(out, /shop: projects\/shop\/src\/static\/terms\.html/);
});
