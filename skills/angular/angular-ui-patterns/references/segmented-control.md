# SegmentedControl

A row of connected segments, one per option, where exactly one is selected. Typical use: a theme setting with System, Light and Dark.

Semantically it is a radio group, so it is built on `fieldset`, `legend` and `input[type=radio]`. The radios stay in the DOM and keep focus; only their circles are hidden. Native radios already give the [WAI-ARIA radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) keyboard behavior: Tab lands on the checked option, arrow keys move and select.

## Component

```ts
import {
  Component,
  ElementRef,
  input,
  model,
  output,
  viewChildren,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';

export interface SegmentedControlOption<T> {
  readonly value: T;
  readonly label: string;
}

@Component({
  selector: 'ui-segmented-control',
  template: `
    <fieldset [disabled]="disabled()" (focusout)="onFocusOut($event)">
      <legend>{{ label() }}</legend>
      @for (option of options(); track option.value) {
        <label>
          <input
            #radio
            type="radio"
            [name]="name()"
            [checked]="option.value === value()"
            (change)="value.set(option.value)"
          />
          {{ option.label }}
        </label>
      }
    </fieldset>
  `,
  styles: `
    fieldset {
      display: inline-flex;
      margin: 0;
      padding: 2px;
      border: 1px solid #c4c4c8;
      border-radius: 8px;
    }
    legend {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    label {
      padding: 4px 12px;
      border-radius: 6px;
      cursor: pointer;
    }
    label:has(:checked) {
      background: #1f1f24;
      color: #fff;
    }
    label:has(:focus-visible) {
      outline: 2px solid #3b82f6;
      outline-offset: 2px;
    }
    fieldset:disabled label {
      cursor: not-allowed;
      opacity: 0.5;
    }
    input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
    }
  `,
})
export class SegmentedControl<T> implements FormValueControl<T> {
  readonly value = model.required<NoInfer<T>>();
  readonly name = input.required<string>();
  readonly disabled = input(false);
  readonly touch = output<void>();

  readonly label = input.required<string>();
  readonly options = input.required<readonly SegmentedControlOption<T>[]>();

  private readonly radios = viewChildren<ElementRef<HTMLInputElement>>('radio');

  focus(options?: FocusOptions): void {
    const radios = this.radios().map((radio) => radio.nativeElement);
    (radios.find((radio) => radio.checked) ?? radios[0])?.focus(options);
  }

  protected onFocusOut(event: FocusEvent): void {
    const fieldset = event.currentTarget as HTMLFieldSetElement;
    if (!fieldset.contains(event.relatedTarget as Node | null)) {
      this.touch.emit();
    }
  }
}
```

## Usage

```ts
import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { SegmentedControl, type SegmentedControlOption } from './segmented-control';

type ThemeOption = 'system' | 'light' | 'dark';

@Component({
  selector: 'app-settings',
  imports: [FormField, SegmentedControl],
  template: `
    <ui-segmented-control
      label="Theme"
      [options]="themeOptions"
      [formField]="settingsForm.theme"
    />
  `,
})
export class Settings {
  protected readonly themeOptions: readonly SegmentedControlOption<ThemeOption>[] = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  private readonly settings = signal<{ theme: ThemeOption }>({ theme: 'light' });
  protected readonly settingsForm = form(this.settings);
}
```

Type the options array with the field's value type. `T` is inferred from `[options]`.

## Why each member is there

| Member | Role |
| --- | --- |
| `value` | The selected option's value, the one property `FormValueControl` requires. `NoInfer<T>` makes `T` come from `options` alone, so binding a field of another type (a `string` field to `ThemeOption` options) fails the template type check with TS2322. Without `NoInfer` it compiles because `T` widens to `string`. |
| `name` | Shared by every radio so they form one group. `[formField]` sets a name unique to the form and field, so callers do not pass it. |
| `disabled` | Bound by `[formField]` from `disabled()` rules. `fieldset[disabled]` disables every radio at once. |
| `touch` | Marks the field touched. Emit it only when focus leaves the whole group: moving between segments with arrow keys fires `focusout` inside the group and must not count. |
| `focus()` | Called by `focusBoundControl()`, for example to focus the first invalid field on submit. The host element is not focusable, so it focuses the checked radio, or the first one. |
| `legend` | The group's accessible name. It is hidden visually because the segments already say what they choose; keep it in the DOM. |

## Checks

- `ng build` passes, and binding a field whose type differs from the options' value type fails with TS2322.
- Clicking a segment updates the field's value; the field's value change updates the checked segment.
- Tab focuses the checked segment; arrow keys move the selection without marking the field touched; Tab out marks it touched.
- A `disabled()` rule on the field disables every segment.
