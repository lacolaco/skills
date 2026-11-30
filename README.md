# Skills

My agent skills for Angular and web development.

Each skill is a `SKILL.md` with the scripts it runs beside it. They work with any agent that reads Agent Skills.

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

## Engineering

### Model-invoked

- **[migrate-angular-oxfmt](./skills/engineering/migrate-angular-oxfmt/SKILL.md)**: Migrate an Angular CLI workspace from Prettier to oxfmt, including Angular template formatting.

## License

MIT
