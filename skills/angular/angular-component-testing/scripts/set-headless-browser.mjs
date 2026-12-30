#!/usr/bin/env node
// Sets `browsers` to `["ChromiumHeadless"]` on `@angular/build:unit-test`
// targets in `angular.json`. Safe to rerun: leaves matching targets unchanged
// and reports what changed.
//
// Usage: node set-headless-browser.mjs [workspace-dir] [--project <name>]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const UNIT_TEST_BUILDER = "@angular/build:unit-test";
const TARGET_BROWSERS = ["ChromiumHeadless"];

function parseArgs(argv) {
  let workspace = ".";
  let workspaceSet = false;
  let projectName;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--project") {
      const value = argv[i + 1];
      if (!value || value.startsWith("-")) {
        throw new Error("Missing value after --project.");
      }
      projectName = value;
      i += 1;
    } else if (arg.startsWith("--project=")) {
      projectName = arg.slice("--project=".length);
      if (!projectName) {
        throw new Error("Missing value after --project=.");
      }
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!workspaceSet) {
      workspace = arg;
      workspaceSet = true;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return { workspace, projectName };
}

function getTestTarget(project) {
  return project?.architect?.test ?? project?.targets?.test;
}

function isTargetHeadless(browsers) {
  return (
    Array.isArray(browsers) &&
    browsers.length === 1 &&
    browsers[0] === TARGET_BROWSERS[0]
  );
}

let args;
try {
  args = parseArgs(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const angularJsonPath = join(args.workspace, "angular.json");
if (!existsSync(angularJsonPath)) {
  console.error(`${angularJsonPath} not found.`);
  process.exit(1);
}

const angularJson = JSON.parse(readFileSync(angularJsonPath, "utf8"));
const projects = angularJson.projects ?? {};

const selectedEntries = [];
if (args.projectName !== undefined) {
  const project = projects[args.projectName];
  if (!project) {
    console.error(`Project "${args.projectName}" not found in angular.json.`);
    process.exit(1);
  }
  const testTarget = getTestTarget(project);
  if (!testTarget || testTarget.builder !== UNIT_TEST_BUILDER) {
    console.error(
      `Project "${args.projectName}" does not use ${UNIT_TEST_BUILDER} for its test target.`,
    );
    process.exit(1);
  }
  selectedEntries.push([args.projectName, testTarget]);
} else {
  for (const [name, project] of Object.entries(projects)) {
    const testTarget = getTestTarget(project);
    if (testTarget?.builder === UNIT_TEST_BUILDER) {
      selectedEntries.push([name, testTarget]);
    }
  }
  if (selectedEntries.length === 0) {
    console.error(`No project using ${UNIT_TEST_BUILDER} found in angular.json.`);
    process.exit(1);
  }
}

let changed = false;
for (const [name, testTarget] of selectedEntries) {
  testTarget.options ??= {};
  const previous = testTarget.options.browsers;
  if (isTargetHeadless(previous)) {
    console.log(`${name}: browsers unchanged (["ChromiumHeadless"])`);
    continue;
  }
  testTarget.options.browsers = [...TARGET_BROWSERS];
  changed = true;
  const beforeLabel = previous === undefined ? "(unset)" : JSON.stringify(previous);
  console.log(`${name}: browsers ${beforeLabel} -> ["ChromiumHeadless"]`);
}

if (changed) {
  writeFileSync(angularJsonPath, `${JSON.stringify(angularJson, null, 2)}\n`);
}
