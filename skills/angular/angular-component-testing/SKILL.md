---
name: angular-component-testing
description: Write and review Angular component and directive tests using Angular Testing Library (`@testing-library/angular/zoneless`) and Vitest browser mode on headless Chromium, or set up that test stack in an Angular CLI workspace. Use when creating, editing, or reviewing `*.spec.ts` files for Angular components or directives, or configuring browser-based component testing.
---

# Angular component testing

For Angular component and directive tests, this skill takes precedence over `TestBed.createComponent` guidance from other skills, including the official `angular-developer` skill's `testing-fundamentals.md`. Leave service, pipe, guard, resolver, and other non-component/directive unit tests to those skills.

Verified with Angular CLI / `@angular/build` 22.3.2, `@angular/core` 22.3.4, Vitest 5.1.2, `@vitest/browser-playwright` 5.1.2, Playwright 1.66.1, `@testing-library/angular` 19.7.0, and `@testing-library/dom` 10.4.2.

## Scope

- Covers writing and reviewing component and directive tests with `@testing-library/angular/zoneless`, plus setting up Vitest browser mode on headless Chromium in projects that lack it.
- Migrating existing `TestBed` test suites is out of scope.
- Projects using `zone.js` (`provideZoneChangeDetection()` and `zone.js` in polyfills) are out of scope: `@testing-library/angular/zoneless` relies on Angular's zoneless change detection scheduler and does not trigger change detection after interactions or async updates under `zone.js`.

## Setup (when Vitest browser mode or Testing Library is missing)

Check `package.json`, `angular.json`, and `tsconfig.spec.json` first. If `@vitest/browser-playwright`, `@testing-library/angular`, `@testing-library/dom`, or `"ChromiumHeadless"` in `angular.json` is missing:

1. Show the user the exact setup changes before editing anything:
   - `package.json` `devDependencies`: add `@vitest/browser-playwright`, `playwright` (added by `ng add`), `@testing-library/angular`, and `@testing-library/dom`
   - `angular.json`: set the unit-test target's `options.browsers` to `["ChromiumHeadless"]`
   - `tsconfig.spec.json`: add `"@vitest/browser-playwright"` to `compilerOptions.types` (added by `ng add`)
2. Ask the user once for consent. If declined, stop and do not write tests another way.
3. Run the schematic (use the workspace package manager when installing packages):

```sh
npx ng add @vitest/browser-playwright --skip-confirmation
npm i -D @testing-library/angular @testing-library/dom
```

4. `ng add` sets `browsers` to `["chromium"]` (headed with Vitest UI). Run [scripts/set-headless-browser.mjs](./scripts/set-headless-browser.mjs) from the workspace root to switch `@angular/build:unit-test` targets to `["ChromiumHeadless"]`:

```sh
node <folder of this SKILL.md>/scripts/set-headless-browser.mjs .
```

5. Confirm `tsconfig.spec.json` includes `"types": ["vitest/globals", "@vitest/browser-playwright"]`. No extra setup file or `@testing-library/jest-dom` is needed for Vitest browser matchers (`expect.element`, `toBeInTheDocument`, `toBeVisible`, `toHaveTextContent`, `toBeDisabled`, `toHaveAttribute`).

Run tests with `ng test --watch=false`.

## Component and directive testing rules

- **Import from `@testing-library/angular/zoneless` only.** Never import from `@testing-library/angular` or `@testing-library/angular/zone`.
- **No `fixture.componentInstance`, `fixture.debugElement`, or `By`.** Assert against the DOM, plus the output spies and `HttpTestingController` requests the test supplies.
- **Bind inputs and outputs with Angular's bindings API.** Pass `inputBinding('name', signal)` and `outputBinding('event', vi.fn())` to `render(..., { bindings })`. To update an input, call `.set(...)` on the signal; because zoneless updates flush asynchronously, assert on an existing element with `await expect.element(element).toHaveTextContent(...)` or await the new state with `findBy*`.
- **Interact via `userEvent` from `vitest/browser`.** Pass elements returned by Testing Library queries. Never use `@testing-library/user-event` or `fireEvent`.
- **Assert via `expect.element(...)` and Vitest built-in matchers.** Await elements that appear asynchronously with `findBy*`. Never use `@testing-library/jest-dom`.
- **Follow Testing Library query priority:** `ByRole` (with `name`), `ByLabelText`, `ByPlaceholderText`, `ByText`, `ByDisplayValue`, `ByAltText`, `ByTitle`, and `ByTestId` only as a last resort. Never use `container.querySelector` or `fixture.nativeElement.querySelector`.
- **Call public methods through a wrapper host template.** Render an inline template with a template reference (`#cmp`) and a host control that invokes the method.
- **Test directives through a host template.** Pass a template string using the directive and list the directive in `imports`.
- **Render real child components by default.** Stub a child only when its dependencies cannot be provided, using `importOverrides: [{ replace: RealChild, with: StubChild }]`. Use `configureTestBed` when TestBed-level configuration is needed before compilation. Never use `NO_ERRORS_SCHEMA` or `CUSTOM_ELEMENTS_SCHEMA`.
- **Fake services and answer HTTP requests explicitly.** Provide hand-written fakes via `providers: [{ provide: Service, useValue: ... }]` (or `useClass`). Test HTTP calls with `provideHttpClient()`, `provideHttpClientTesting()`, and `TestBed.inject(HttpTestingController)`. Never use `vi.mock` on modules.
- **Test routed components with `RouterTestingHarness`.** Provide routes with `provideRouter(...)`, navigate with `RouterTestingHarness.create()` and `harness.navigateByUrl(...)`, and query the DOM with `screen` from `@testing-library/angular/zoneless`.

## Verified examples

### Signal inputs, outputs, `userEvent`, `expect.element`, and `findBy*`

```ts
import { inputBinding, outputBinding, signal } from '@angular/core';
import { render } from '@testing-library/angular/zoneless';
import { userEvent } from 'vitest/browser';
import { Counter } from './counter';

it('updates signal inputs, emits outputs, and reflects DOM state', async () => {
  const label = signal('Initial');
  const onChanged = vi.fn();

  const { getByRole, getByText } = await render(Counter, {
    bindings: [
      inputBinding('label', label),
      inputBinding('initial', () => 0),
      outputBinding('changed', onChanged),
    ],
  });

  await expect.element(getByRole('heading', { name: 'Initial' })).toBeVisible();
  await expect.element(getByRole('button', { name: 'Reset' })).toBeDisabled();

  label.set('Updated');
  await expect.element(getByRole('heading')).toHaveTextContent('Updated');

  await userEvent.click(getByRole('button', { name: 'Increment' }));
  expect(onChanged).toHaveBeenCalledWith(1);
  await expect.element(getByText('Count: 1')).toBeVisible();
  await expect.element(getByRole('button', { name: 'Reset' })).toBeEnabled();
});

it('waits for async elements with findBy*', async () => {
  const { findByRole, getByRole } = await render(Counter, {
    bindings: [inputBinding('label', () => 'Async')],
  });

  await userEvent.click(getByRole('button', { name: 'Load summary' }));

  const status = await findByRole('status');
  await expect.element(status).toHaveTextContent('Total is 0');
});
```

### Public methods via wrapper host template

```ts
it('calls public methods through a wrapper host template', async () => {
  const { getByRole, getByText } = await render(
    `<app-counter #counter label="Hosted" [initial]="3" />
     <button type="button" (click)="counter.reset()">Host reset</button>`,
    { imports: [Counter] },
  );

  await expect.element(getByText('Count: 3')).toBeVisible();
  await userEvent.click(getByRole('button', { name: 'Host reset' }));
  await expect.element(getByText('Count: 0')).toBeVisible();
});
```

### Attribute directives

```ts
import { render } from '@testing-library/angular/zoneless';
import { userEvent } from 'vitest/browser';
import { Highlight } from './highlight';

it('toggles highlight state on click', async () => {
  const { getByText } = await render('<button type="button" appHighlight="gold">Notice</button>', {
    imports: [Highlight],
  });

  const target = getByText('Notice');
  await expect.element(target).toHaveAttribute('data-highlighted', 'false');

  await userEvent.click(target);
  await expect.element(target).toHaveAttribute('data-highlighted', 'true');
});
```

### Child stubbing (`importOverrides`) and service fakes

```ts
import { Component } from '@angular/core';
import { render } from '@testing-library/angular/zoneless';
import { Dashboard, GreetingService, HeavyChart } from './dashboard';

@Component({
  selector: 'app-heavy-chart',
  host: { 'data-stub': 'heavy-chart' },
  template: `<p>Stubbed chart</p>`,
})
class StubHeavyChart {}

it('stubs a child component with importOverrides and uses a fake service', async () => {
  const { getByRole, getByText } = await render(Dashboard, {
    providers: [{ provide: GreetingService, useValue: { greet: () => 'Fake greeting' } }],
    importOverrides: [{ replace: HeavyChart, with: StubHeavyChart }],
  });

  await expect.element(getByRole('heading', { name: 'Fake greeting' })).toBeVisible();
  await expect.element(getByText('Stubbed chart')).toBeVisible();
});
```

### HTTP with `HttpTestingController`

```ts
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { render } from '@testing-library/angular/zoneless';
import { userEvent } from 'vitest/browser';
import { Users } from './users';

it('loads users through HttpTestingController', async () => {
  const { getByRole, findByText } = await render(Users, {
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const httpTesting = TestBed.inject(HttpTestingController);

  await userEvent.click(getByRole('button', { name: 'Load users' }));

  const req = httpTesting.expectOne('/api/users');
  expect(req.request.method).toBe('GET');
  req.flush([{ id: 1, name: 'Ada Lovelace' }]);

  await expect.element(await findByText('Ada Lovelace')).toBeVisible();
  httpTesting.verify();
});
```

### Routed components with `RouterTestingHarness`

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { screen } from '@testing-library/angular/zoneless';
import { userEvent } from 'vitest/browser';
import { Home, ItemDetail } from './routed';

it('navigates between routes with RouterTestingHarness', async () => {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [
          { path: '', component: Home },
          { path: 'items/:id', component: ItemDetail },
        ],
        withComponentInputBinding(),
      ),
    ],
  });

  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl('/');

  await expect.element(screen.getByRole('heading', { name: 'Home' })).toBeVisible();

  await userEvent.click(screen.getByRole('link', { name: 'View item 42' }));

  await expect.element(await screen.findByRole('heading', { name: 'Item 42' })).toBeVisible();
});
```
