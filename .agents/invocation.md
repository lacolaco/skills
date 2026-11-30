# Model-invoked vs user-invoked

Every `SKILL.md` is one of two kinds:

- **User-invoked**: reachable only when the human types its name. Set `disable-model-invocation: true` in the frontmatter (Claude Code) and `policy.allow_implicit_invocation: false` in `agents/openai.yaml` (Codex). The `description` is a one-line summary for a person browsing commands, with no trigger phrases.
- **Model-invoked**: reachable by the model or the human. Omit both settings. The `description` keeps trigger phrasing ("Use when the user wants...") so the model reaches for it. Keep a skill model-invoked when the model could usefully run it on its own.

Every skill has an `agents/openai.yaml` beside its `SKILL.md` with `interface.display_name` and `interface.short_description` for the Codex skill picker. Keep its `policy` in sync with the frontmatter.

A step that runs another skill says "Call the Skill tool with `<name>`", one skill per call, and names only model-invoked skills. A user-invoked prerequisite is phrased as an instruction for the human to run it.

Bucket `README.md`s and the top-level `README.md` group entries into **User-invoked** and **Model-invoked**.
