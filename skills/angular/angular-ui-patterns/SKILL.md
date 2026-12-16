---
name: angular-ui-patterns
description: Reference implementations of UI patterns that HTML has no element for, written as Angular components that bind to Signal Forms with `[formField]`. Use when building, reviewing or naming such a control in an Angular project, such as a segmented control (also called a segmented button, toggle button group or button group), or when a custom control must work with `[formField]`.
---

# Angular UI patterns

Each pattern is a UI control that HTML has no element for, with the Angular component to write for it. Verified with Angular 22.3 and TypeScript 6.0.

| Pattern | Also called | Built on | Reference |
| --- | --- | --- | --- |
| SegmentedControl | segmented button, toggle button group, button group | `fieldset` and `input[type=radio]` | [segmented-control.md](references/segmented-control.md) |

Read the pattern's reference before writing the component. For every pattern:

- Use the pattern name for the class, the selector and the file, and in conversation. Do not rename it after the local synonym.
- Keep the native elements the pattern is built on. Do not replace them with `div` or `button` elements carrying ARIA roles: the native elements supply keyboard handling and form semantics.
- Write the component into the project's shared UI folder, then restyle it with the project's tokens. Keep the template structure, the inputs and the form contract.
- The component implements `FormValueControl<T>` from `@angular/forms/signals`, so it binds with `[formField]` like a native input. Do not add a `ControlValueAccessor`.
- If a form needs a state the reference leaves out (`readonly`, `errors`, `required`), add that input from `FormUiControl` and keep the rest unchanged.
