## What it does

`migrate-angular-oxfmt` moves an Angular CLI workspace from Prettier to [oxfmt](https://oxc.rs/docs/guide/usage/formatter). It finds every place Prettier is configured or run, converts the config with `oxfmt --migrate=prettier`, points oxfmt's Angular template formatting at the right files, removes Prettier, and formats the workspace in a commit of its own so the formatting diff can be reviewed alone.

It needs oxfmt 0.81.0 or later, the release where Angular templates are formatted by oxfmt's native HTML formatter.

## When to reach for it

Type `/migrate-angular-oxfmt`, or the agent reaches for it when you ask to switch an Angular project to oxfmt or to replace Prettier with oxfmt.

| Your situation | Where to go |
| --- | --- |
| Angular CLI workspace formatted with Prettier | `migrate-angular-oxfmt` |
| Angular CLI workspace with no formatter yet | `migrate-angular-oxfmt` (it starts from `oxfmt --init`) |
| Not an Angular project | `npx oxfmt --migrate=prettier` and the [oxfmt docs](https://oxc.rs/docs/guide/usage/formatter) |

## Install

```bash
npx skills add lacolaco/skills --skill migrate-angular-oxfmt
```

Update with `npx skills update`. To install every skill, see the [README](../../README.md#installation).

## Common questions

**Why does it change the association that `--migrate=prettier` wrote?**

The Prettier config that Angular CLI generates formats every `*.html` file as Angular. `--migrate=prettier` copies that as an `angular-html` association on `*.html`, which also catches `src/index.html` and any static HTML page. The skill's script narrows it to the template folders of the projects in `angular.json`: the `app` folder of each application and the `lib` folder of each library.

**Why does oxfmt leave my templates unformatted without the association?**

oxfmt recognizes Angular templates by the name `*.component.html`. Angular CLI 20 and later names them `foo.html`, so oxfmt formats them as plain HTML: it wraps `@let` and `@if` blocks as text, and fails on binding names that are not HTML attribute names, such as `[class.bg-red-500/10]`.

**Will my templates change?**

With the same options, oxfmt gives the same output as Prettier for control flow, bindings, pipes, `@let` and structural directives. Differences come from options that did not carry over, from ICU messages inside elements, which oxfmt keeps on one line, and from a `@defer` whose parameters span lines, such as a `viewport` trigger with an options object: oxfmt joins them onto the `@defer (` line ([oxc-project/oxc#30604](https://github.com/oxc-project/oxc/issues/30604)). When Prettier had no `printWidth`, the migration sets 80 to keep Prettier's default; oxfmt's own default is 100.

**Are inline templates formatted?**

Yes, by default, as Prettier did. `embeddedLanguageFormatting: "off"` leaves them as written.

## It's working if

- `.oxfmtrc.json` has an `angular-html` association naming your template folders.
- Nothing in `package.json`, hooks, CI or `.vscode/` still runs Prettier.
- `npx oxfmt --check`, `ng build` and `ng test` pass.
- The formatting commit is separate from the migration commit.
