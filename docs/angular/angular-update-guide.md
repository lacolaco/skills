## What it does

`angular-update-guide` gives the agent the breaking changes and migration items for every Angular major-to-major step from v6 to v22, one file per step. The files are generated from the [Angular Update Guide](https://angular.dev/update-guide) data in [angular/angular](https://github.com/angular/angular), so the agent reads them directly instead of browsing the docs site. A daily workflow regenerates them when the upstream data changes.

It is reference data, not a procedure: it says what changes between two majors, not how to run the update.

**Unofficial.** Not affiliated with, endorsed by, or supported by Google or the Angular team.

## When to reach for it

Nothing needs to name it. The agent reaches for it inside requests such as:

> Upgrade this project to Angular 21.

> We're on v18 and want to get to v21. Walk me through it one major at a time, and tell me what breaks at each step.

> What breaks between Angular 20 and 21 for this codebase? Don't change anything yet, just show me the list.

| Your situation | Where to go |
| --- | --- |
| Raising the Angular major version, or checking what breaks before you do | `angular-update-guide` |
| A minor or patch update, or a non-Angular dependency | Not this skill |
| How to run `ng update` and fix its fallout | Your own update procedure, with this skill as its data |

## Install

```bash
npx skills add lacolaco/skills --skill angular-update-guide
```

Update with `npx skills update`. To install every skill, see the [README](../../README.md#installation).

## Common questions

**I installed it from `lacolaco/angular-skills`. What now?**

That repository is archived and no longer updated. Remove the old copy and install it from here with the command above.

**Why nothing before v6?**

Upstream draws the same boundary: the Update Guide hands anything below v6 to `renderPreV6Instructions()` instead of the recommendation list.

**Why is there no complexity level?**

`Basic` / `Medium` / `Advanced` limits how many items a person sees at once. An agent reads the whole file, so the level would only serve as grounds for dropping items upstream counts as part of the update.

**Why aren't items filtered by Angular Material, ngUpgrade or Windows?**

The conditions stay on the items. The agent decides which apply by reading the project's `package.json`, source and platform, which is more accurate than a filter chosen in advance.

## It's working if

- The agent plans one major at a time and reads `references/v{N}-to-v{N+1}.xml` for each step.
- It resolves Material, ngUpgrade and Windows conditions from the project without asking you.
- It keeps an item unless it can say why the item does not apply to the project.
