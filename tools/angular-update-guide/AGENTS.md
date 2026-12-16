# angular-update-guide build

Generates `skills/angular/angular-update-guide/` from the Angular Update Guide sources in `angular/angular`.

```sh
git submodule update --init      # populates upstream/angular, which the build reads
pnpm run build:angular-update-guide
pnpm test
pnpm run typecheck
```

The build is deterministic: a second run leaves `git status` clean. That is the check that a change to the build kept the property.

## Generated and hand-written

- Generated: every file under `references/`, and the regions of `SKILL.md` between the `<!-- REFERENCES:START -->` and `<!-- SOURCE:START -->` marker pairs. Edits there are lost on the next build; change `render.ts`.
- Hand-written: the rest of `SKILL.md` and `docs/angular/angular-update-guide.md`.
- Commit hand edits before running the build or `git checkout -- <path>`.

## Pipeline

- `upstream/angular` is a submodule pinned to an `angular/angular` commit, sparse-checked-out to `adev/src/app/features/update`. The pin records which upstream revision the output came from. Put it back if you move it while working.
- `main.ts` reads `recommendations.ts` and `update.component.ts` as text. `extract.ts` walks their AST with the TypeScript compiler API, without executing or type-checking them. Validation is deliberately brittle: an unknown field, a populated dead field (`angularCLI`, `pwa`) or a `level` outside the enum throws, so an upstream shape change fails the build instead of dropping data. `level` is validated but never rendered.
- `render.ts` sorts each step into `before` / `during` / `after` per major pair with `classify()`, a port of upstream's `showUpdatePath()` without its level and option filter, writes one XML file per pair and patches the `SKILL.md` marker regions.
- The upstream SHA lives only in `SKILL.md`, so reference files change only when the guide data changes. The daily `sync-angular-update-guide` workflow relies on that to open a PR only when `references/` changes. That PR also bumps the patch version, because plugin installs update only on a version change.

## Constraints

- The skill directory must not depend on anything outside itself.
- Stay on TypeScript 6. `extract.ts` imports the classic compiler API from the package root, which TypeScript 7 moved to `typescript/unstable/ast`. `renovate.json` holds `typescript` below 7.
- Verify an output format change against the previous output from git history, not by eye: strip only the attribute you meant to change and confirm the rest matches in order.

## Decisions to preserve

Each is explained under "Common questions" in `docs/angular/angular-update-guide.md`; reversing one means editing that page in the same change.

- The complexity level (`Basic` / `Medium` / `Advanced`) is not emitted.
- Option conditions (`material` / `ngUpgrade` / `windows`) stay on the items instead of being pre-filtered.
- Updates from before v6 are out of scope.
- `SKILL.md` says what changes between two majors, never how to perform the update.
