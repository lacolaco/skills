## What it does

`angular-ui-patterns` gives the agent one reference implementation per UI pattern that HTML has no element for, written as an Angular component that binds to Signal Forms with `[formField]`. Without a reference, an agent asked for the same control writes a different shape each time and rarely implements `FormValueControl<T>`. With it, every SegmentedControl in a project has the same name, structure and form contract.

The first pattern is **SegmentedControl**: a radio group built on `fieldset` and `input[type=radio]`, typed by its options with `NoInfer<T>`, with `disabled`, `touch` and `focus()` wired to the field. The background is in the blog post [Angular: Signal Forms対応したSegmented Controlの実装](https://blog.lacolaco.net/posts/angular-signal-forms-segmented-control/) (Japanese).

Verified with Angular 22.3 and TypeScript 6.0.

## When to reach for it

The agent reaches for it when you ask for one of its patterns by name or by a synonym, or when a custom control has to work with `[formField]`.

| Your situation | Where to go |
| --- | --- |
| A segmented control, segmented button or toggle button group in an Angular app | `angular-ui-patterns` |
| A native input (text, number, checkbox, radio) bound to Signal Forms | The official `angular-developer` skill |
| A pattern this skill does not list yet | The official [custom controls guide](https://angular.dev/guide/forms/signals/custom-controls) |

## Install

```bash
npx skills add lacolaco/skills --skill angular-ui-patterns
```

Update with `npx skills update`. To install every skill, see the [README](../../README.md#installation).

## Common questions

**Why radio inputs instead of buttons?**

A segmented control chooses one of several options, which is what a radio group is. Native radios give the keyboard behavior (Tab to the checked option, arrow keys to move) and form semantics for free. The radios are hidden visually and stay focusable.

**Why `NoInfer<T>` on `value`?**

So that `T` is inferred from the options alone. Binding a `string` field to options typed `'system' | 'light' | 'dark'` then fails the template type check. Without `NoInfer`, `T` widens to `string` and the mistake compiles.

**Can I change the styles?**

Yes. Restyle it with your project's tokens. Keep the template structure, the inputs and the form contract.

## It's working if

- The component is named `SegmentedControl` in code and conversation, whatever the local synonym.
- It implements `FormValueControl<T>` and binds with `[formField]`, with no `ControlValueAccessor`.
- Binding a field of the wrong type fails `ng build`.
- Tab and arrow keys move through the segments, and a `disabled()` rule disables the whole group.
