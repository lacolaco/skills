import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

const script = new URL("./set-headless-browser.mjs", import.meta.url).pathname;

function workspace(angularJson) {
  const dir = mkdtempSync(join(tmpdir(), "ng-headless-"));
  const path = join(dir, "angular.json");
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(angularJson, null, 2));
  return dir;
}

function run(dir, extraArgs = []) {
  const out = execFileSync("node", [script, dir, ...extraArgs], { encoding: "utf8" });
  return { out, angularJson: JSON.parse(readFileSync(join(dir, "angular.json"), "utf8")) };
}

test("replaces chromium with ChromiumHeadless and reruns idempotently", () => {
  const dir = workspace({
    projects: {
      app: {
        architect: {
          test: {
            builder: "@angular/build:unit-test",
            options: { browsers: ["chromium"] },
          },
        },
      },
    },
  });

  const first = run(dir);
  assert.deepEqual(first.angularJson.projects.app.architect.test.options.browsers, [
    "ChromiumHeadless",
  ]);
  assert.match(first.out, /app: browsers \["chromium"\] -> \["ChromiumHeadless"\]/);

  const second = run(dir);
  assert.deepEqual(second.angularJson.projects.app.architect.test.options.browsers, [
    "ChromiumHeadless",
  ]);
  assert.match(second.out, /app: browsers unchanged \(\["ChromiumHeadless"\]\)/);
});

test("updates only unit-test projects when --project is omitted and skips karma", () => {
  const dir = workspace({
    projects: {
      web: {
        architect: {
          test: {
            builder: "@angular/build:unit-test",
          },
        },
      },
      legacy: {
        architect: {
          test: {
            builder: "@angular-devkit/build-angular:karma",
            options: { browsers: ["Chrome"] },
          },
        },
      },
    },
  });

  const { out, angularJson } = run(dir);
  assert.deepEqual(angularJson.projects.web.architect.test.options.browsers, [
    "ChromiumHeadless",
  ]);
  assert.deepEqual(angularJson.projects.legacy.architect.test.options.browsers, ["Chrome"]);
  assert.match(out, /web: browsers \(unset\) -> \["ChromiumHeadless"\]/);
});

test("targets only the named project when --project is passed", () => {
  const dir = workspace({
    projects: {
      one: {
        architect: {
          test: {
            builder: "@angular/build:unit-test",
            options: { browsers: ["chromium"] },
          },
        },
      },
      two: {
        architect: {
          test: {
            builder: "@angular/build:unit-test",
            options: { browsers: ["chromium"] },
          },
        },
      },
    },
  });

  const { angularJson } = run(dir, ["--project", "two"]);
  assert.deepEqual(angularJson.projects.one.architect.test.options.browsers, ["chromium"]);
  assert.deepEqual(angularJson.projects.two.architect.test.options.browsers, [
    "ChromiumHeadless",
  ]);
});

test("exits non-zero when --project has a non-unit-test builder", () => {
  const dir = workspace({
    projects: {
      legacy: {
        architect: {
          test: {
            builder: "@angular-devkit/build-angular:karma",
          },
        },
      },
    },
  });

  assert.throws(() => run(dir, ["--project", "legacy"]), /does not use @angular\/build:unit-test/);
});
