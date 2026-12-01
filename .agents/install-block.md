# The canonical install block

`README.md` copies the plugin blocks from here verbatim. Every page under `docs/` copies the one-skill block, with `<skill-name>` replaced by that page's skill. Change them here first, then propagate.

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

## One skill (docs pages)

<canonical-block name="one-skill">

```bash
npx skills add lacolaco/skills --skill <skill-name>
```

Update with `npx skills update`. To install every skill, see the [README](../../README.md#installation).

</canonical-block>
