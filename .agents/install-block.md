# The canonical install block

`README.md` and every page under `docs/` copy the install commands from here verbatim. Change them here first, then propagate.

Claude Code, Codex and Copilot install from this repo's marketplace (`.claude-plugin/marketplace.json` and `plugin.json`). Those installs pick up a release only when `version` in `plugin.json` changes, so bump it with `package.json` on every release. Every other agent uses skills.sh, which copies files and updates only on `npx skills update`.

## Claude Code

<canonical-block name="claude-code">

```bash
claude plugin marketplace add lacolaco/skills
claude plugin install lacolaco-skills@lacolaco
```

</canonical-block>

## Codex

<canonical-block name="codex">

```bash
codex plugin marketplace add lacolaco/skills
codex plugin add lacolaco-skills@lacolaco
```

</canonical-block>

## GitHub Copilot

<canonical-block name="copilot">

```bash
copilot plugin marketplace add lacolaco/skills
copilot plugin install lacolaco-skills@lacolaco
```

</canonical-block>

## Everyone else (manual updates)

<canonical-block name="skills-sh">

```bash
npx skills add lacolaco/skills
```

Update with `npx skills update`.

</canonical-block>
