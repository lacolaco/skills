Skills are organized into bucket folders under `skills/`:

- `angular/`: Angular development
- `misc/`: kept around but not promoted
- `in-progress/`: public on purpose, feedback wanted, not shipped in the plugin
- `deprecated/`: no longer used

Create a bucket folder only when its first skill arrives.

Every skill in a topic bucket such as `angular/` (the **promoted** buckets) must have an entry in the top-level `README.md`, an entry in `.claude-plugin/plugin.json`'s `skills` array, and a human-facing docs page at `docs/<bucket>/<skill-name>.md` with the sections **What it does**, **When to reach for it**, **Common questions** and **It's working if**. Skills in `misc/`, `in-progress/` and `deprecated/` appear in none of them.

Each skill entry in the top-level `README.md` and in its bucket `README.md` links the skill name to its `SKILL.md`. Bucket `README.md`s list every skill in the bucket with a one-line description.

Install commands are copied verbatim from [.agents/install-block.md](./.agents/install-block.md): the plugin blocks into `README.md`, the one-skill block into each docs page, which installs only that skill. Run `claude plugin validate .` after touching `.claude-plugin/`. Bump `version` in `package.json` and `.claude-plugin/plugin.json` together on every release.

Every `SKILL.md` is either user-invoked or model-invoked. See [.agents/invocation.md](./.agents/invocation.md).

A skill's deterministic steps live in scripts beside it (`skills/<bucket>/<skill>/scripts/`), each with a `*.test.mjs` run by `pnpm test`. A skill generated from upstream data has its build in `tools/<skill>/`, outside the installed directory, with its own `AGENTS.md`; `upstream/` holds the submodules those builds read. `pnpm run check-frontmatter`, `pnpm run typecheck` and `pnpm test` run in CI. The package manager is pnpm, pinned by `packageManager` in `package.json`.

Before writing a claim about a tool's behaviour into a skill, run the tool and check it. Name the tool version the skill was verified against.

No em-dashes anywhere in this repo's prose. Rewrite the sentence with a comma, colon, period or parentheses instead.

All prose and code in this repo is in English.
