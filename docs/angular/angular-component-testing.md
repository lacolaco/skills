## What it does

`angular-component-testing` teaches the agent to write and review Angular component and directive tests with `@testing-library/angular/zoneless` running in Vitest browser mode on headless Chromium, rather than `TestBed.createComponent` with `fixture.componentInstance` and `fixture.debugElement`. When a project does not have that stack configured yet, the skill shows the exact config and `devDependencies` changes, asks once for consent, runs `ng add @vitest/browser-playwright`, installs Testing Library, and switches the unit-test target to `ChromiumHeadless`.

Verified with Angular CLI / `@angular/build` 22.3.2, `@angular/core` 22.3.4, Vitest 5.1.2, `@vitest/browser-playwright` 5.1.2, Playwright 1.66.1, `@testing-library/angular` 19.7.0, and `@testing-library/dom` 10.4.2.

## When to reach for it

The agent reaches for it when you ask to write, update, or review Angular component or directive specs (`*.spec.ts`).

| Your situation | Where to go |
| --- | --- |
| Writing or reviewing Angular component or directive tests | `angular-component-testing` |
| Setting up Vitest browser mode (headless Chromium) and Testing Library | `angular-component-testing` |
| Testing services, pipes, guards, or resolvers | The official `angular-developer` skill |
| Migrating an existing `TestBed` suite or testing a `zone.js` project | Out of scope for `angular-component-testing` |

## Install

```bash
npx skills add lacolaco/skills --skill angular-component-testing
```

Update with `npx skills update`. To install every skill, see the [README](../../README.md#installation).

## Common questions

**Why does it use `ChromiumHeadless` instead of `chromium`?**

`ng add @vitest/browser-playwright` sets `browsers` to `["chromium"]` in `angular.json`, which launches a headed browser and opens the Vitest UI locally. Setting `["ChromiumHeadless"]` runs tests headless in both local runs and CI without extra flags.

**Does it work in a project that still uses `zone.js`?**

No. `@testing-library/angular/zoneless` only triggers initial change detection and relies on Angular's zoneless scheduler to re-render after signal updates, interactions, and async work. Projects configured with `provideZoneChangeDetection()` and `zone.js` in polyfills are out of scope.

**Do Vitest browser assertions need `@testing-library/jest-dom` or a setup file?**

No. After `ng add @vitest/browser-playwright` adds `"@vitest/browser-playwright"` to `tsconfig.spec.json` `compilerOptions.types`, `expect.element(...)` and Vitest's built-in DOM matchers (`toBeInTheDocument`, `toBeVisible`, `toHaveTextContent`, `toBeDisabled`, `toHaveAttribute`) work at compile time and runtime with no setup file.

**How are inputs, outputs, and public methods tested without `fixture.componentInstance`?**

Pass `inputBinding('name', signal)` and `outputBinding('event', vi.fn())` to `render(..., { bindings })`, and update the signal to drive input changes. Call public methods through a wrapper host template using a template reference variable (`#cmp`).

## It's working if

- `angular.json` has `"browsers": ["ChromiumHeadless"]` on the `@angular/build:unit-test` target and `ng test --watch=false` passes headless.
- Component and directive specs import `render` from `@testing-library/angular/zoneless` and `userEvent` from `vitest/browser`, with no `fixture.componentInstance`, `fixture.debugElement`, `By`, or `container.querySelector`.
- Child components render for real unless explicitly stubbed via `importOverrides`, and HTTP or router tests use `HttpTestingController` or `RouterTestingHarness`.
