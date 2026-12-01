---
name: migrate-angular-oxfmt
description: Migrate an Angular CLI workspace from Prettier to oxfmt, including Angular template formatting. Use when the user wants to switch an Angular project to oxfmt, replace Prettier with oxfmt, or set up oxfmt for Angular templates.
---

# Migrate an Angular workspace to oxfmt

Needs oxfmt 0.81.0 or later, where Angular templates are formatted by oxfmt's native HTML formatter.

## 1. Inventory Prettier

Find every place Prettier is configured or run, so nothing keeps calling it after the switch:

- Config: `.prettierrc*`, `prettier.config.*`, the `prettier` key in `package.json`, `.prettierignore`.
- Plugins: `prettier-plugin-*` in `devDependencies`.
- Runners: `package.json` scripts, lint-staged, husky hooks, CI workflows, `.vscode/settings.json` and `.vscode/extensions.json` (`esbenp.prettier-vscode`).

`prettier-plugin-tailwindcss` migrates to `sortTailwindcss`. Tell the user about any other plugin: oxfmt has no plugin system.

## 2. Install and migrate the config

Use the workspace's package manager (read the lockfile).

```sh
npm i -D oxfmt
npx oxfmt --migrate=prettier   # without a Prettier config: npx oxfmt --init
```

`--migrate=prettier` writes `.oxfmtrc.json` and carries over:

- options, with `printWidth: 80` when Prettier had none (oxfmt defaults to 100);
- `.prettierignore` entries into `ignorePatterns`;
- `prettier-plugin-tailwindcss` options into `sortTailwindcss`;
- an `overrides` entry with `parser: angular` into an `associations` entry with `language: angular-html`.

It also sets `sortPackageJson: false`, which keeps `package.json` key order as Prettier did. Resolve each "Please review" line it prints, if any.

## 3. Associate the Angular templates

oxfmt formats a file as an Angular template only when it is named `*.component.html` or matched by an `angular-html` association. Angular CLI 20 and later names templates `foo.html`, which oxfmt otherwise formats as plain HTML: it wraps `@let` and control flow blocks as text, and fails on binding names that are not HTML attribute names (`[class.bg-red-500/10]`). `oxfmt --init` adds no association, and the one `--migrate=prettier` copies from the CLI's Prettier config (`*.html`) also catches `src/index.html` and any static HTML.

With `.oxfmtrc.json` in place, run [scripts/set-angular-associations.mjs](./scripts/set-angular-associations.mjs), in the folder of this `SKILL.md`, from the workspace root:

```sh
node <folder of this SKILL.md>/scripts/set-angular-associations.mjs .
```

It reads `angular.json` and sets one `angular-html` association to the `app` folder of each application and the `lib` folder of each library (under `sourceRoot`, or `sourceRoot/src` for a CLI 22 library), replacing any existing `angular-html` entry. It lists `.html` files under a `sourceRoot` that the globs miss. Add the ones that are Angular templates to `files`.

## 4. Remove Prettier

- Uninstall `prettier` and every `prettier-plugin-*`.
- Delete the Prettier config files, the `prettier` key in `package.json`, and `.prettierignore` (oxfmt reads it when present, so leaving it keeps patterns you meant to move).
- Replace `prettier --write <paths>` with `oxfmt <paths>` and `prettier --check` with `oxfmt --check` in scripts, lint-staged, hooks and CI. Add `"format": "oxfmt"` and `"format:check": "oxfmt --check"` if there are none.
- VS Code: replace `esbenp.prettier-vscode` with `oxc.oxc-vscode` in `.vscode/extensions.json`, and set `"editor.defaultFormatter": "oxc.oxc-vscode"` with `"editor.formatOnSave": true` in `.vscode/settings.json`.

## 5. Format and verify

1. Commit the migration before formatting, so the formatting diff stands alone.
2. Run `npx oxfmt`, then `npx oxfmt --check`.
3. Read the diff. In a workspace Prettier already kept formatted, the diff should be small. With the same options, oxfmt matches Prettier on control flow, bindings, pipes, `@let` and structural directives. Expect changes from options that did not carry over, in ICU messages inside elements, which oxfmt keeps on one line, and in a `@defer` whose parameters span lines (an options object), which oxfmt joins onto the `@defer (` line ([oxc-project/oxc#30604](https://github.com/oxc-project/oxc/issues/30604)). JSON, TypeScript and CSS files Prettier never formatted are formatted now too.
4. Run `ng build` and `ng test --watch=false` (`ng build <project>` for each project when the workspace has no default project).

Inline templates (`template:` in `@Component`) are formatted as Angular templates by default, as Prettier did. `embeddedLanguageFormatting: "off"` stops that: inline templates are left as written, and in template files the HTML is laid out but binding and interpolation expressions are not.
