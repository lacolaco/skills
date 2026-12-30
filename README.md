# Skills

My agent skills for Angular and web development.

Each skill is a `SKILL.md` with the scripts it runs beside it. `angular-update-guide` was previously published from `lacolaco/angular-skills`, now archived. They work with any agent that reads Agent Skills.

## Installation

A plugin updates when a new version is released. [skills.sh](https://skills.sh) copies editable files into your project, and you update them by hand. Pick one per agent.

<details>
<summary><strong>Claude Code</strong></summary>

```bash
claude plugin marketplace add lacolaco/skills
claude plugin install lacolaco-skills@lacolaco
```

</details>

<details>
<summary><strong>Codex</strong></summary>

```bash
codex plugin marketplace add lacolaco/skills
codex plugin add lacolaco-skills@lacolaco
```

</details>

<details>
<summary><strong>GitHub Copilot</strong></summary>

```bash
copilot plugin marketplace add lacolaco/skills
copilot plugin install lacolaco-skills@lacolaco
```

</details>

<details>
<summary><strong>Everyone else</strong> (manual updates)</summary>

```bash
npx skills add lacolaco/skills
```

Update with `npx skills update`.

</details>

## Angular

### Model-invoked

- **[angular-component-testing](./skills/angular/angular-component-testing/SKILL.md)**: Write and review Angular component and directive tests using `@testing-library/angular/zoneless` and Vitest browser mode on headless Chromium.
- **[angular-ui-patterns](./skills/angular/angular-ui-patterns/SKILL.md)**: Reference Angular components, bound to Signal Forms, for UI patterns HTML has no element for. First pattern: SegmentedControl.
- **[angular-update-guide](./skills/angular/angular-update-guide/SKILL.md)**: Breaking changes and migration items for every Angular major-to-major step from v6 to v22, generated from the official Angular Update Guide. Unofficial.
- **[migrate-angular-oxfmt](./skills/angular/migrate-angular-oxfmt/SKILL.md)**: Migrate an Angular CLI workspace from Prettier to oxfmt, including Angular template formatting.

## License

MIT

The generated `angular-update-guide` references derive from [angular/angular](https://github.com/angular/angular), also MIT licensed.
