# Changelog

What changed in setup-ai for a repo that installed it. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions are setup-ai's `plugin.json` version, which `.claude/setup-ai.json` records as
`setupAiVersion`. `status` lists the entries newer than the recorded version.

## [Unreleased]

### Deferred

- `diff` falls back to line counts when `git` is unavailable; it has no built-in unified diff.
- Adopting an equivalent under another path (`rubber-duk.md` for `rubber-duk-review.md`) never
  reports that the template moved since; `diff` shows the current difference on request.
- Changed arrays in `.claude/settings.json` are re-serialized whole (a one-line array the merge
  appends to becomes multi-line); arrays the merge doesn't touch keep their text.

## [0.7.2] - 2026-12-22

### Fixed

- **Explainer pages no longer lose their styles** (dev-workflow 0.5.1). The instructions in both
  explainer templates held a literal style tag, so cutting the style block out by its tag
  started inside the comment and dropped the rule that defines the colours. The comments no
  longer hold that tag, the templates are complete pages to copy whole, and they say to render the
  page before publishing it.

## [0.7.1] - 2026-12-16

### Fixed

- **`check-ai-references.mjs` skips tool caches and agent scratch** (baseline 0.4.1). The
  markdown scan passes over `.superpowers`, `.pytest_cache`, `.ruff_cache`, `.mypy_cache`,
  `.import_linter_cache`, `__pycache__` and `.tox`, beside the dependency and build folders it
  already skipped. A pytest cache's README and the subagent-driven-development workspace's
  briefs and reports otherwise failed the check on paths that exist only in someone's scratch.

## [0.7.0] - 2026-12-15

### Added

- **Working-rule IDs** (baseline 0.4.0). Every rule in `<AI_DIR>/agent-working-rules.md`
  opens with a permanent ID (`[wr:async-first]`). Skills, agents and convention docs cite the
  ID instead of restating the rule (`wr:cite-rule-by-id`); the async-first, archaeology,
  test-phase-label and fixture rules lost their copies in the dev-workflow skills, the
  rubber-duk agents, the comment policy and the test conventions.
- **`<AI_DIR>/scripts/check-ai-references.mjs`** (baseline). Checks every rule ID,
  `@`-import, markdown link, `[[slug]]` and quoted file path in the repo's markdown and exits
  1 on a broken one. Journals get link and slug checks only; third-party skills, git-ignored
  paths and placeholders are skipped. `wr:check-ai-references` makes it mandatory after every
  change; a pack manual step asks for it in the verify command and CI. The wizard runs it at
  the end of an install or update.

### Changed

- review-agents (0.6.0) requires baseline, whose rules its agents and docs cite.
- Example paths in the test-layout convention are placeholders, and the feature-constitution
  README names the constitution convention by its full path, so both pass the check.

## [0.6.0] - 2026-12-15

### Changed

- **rubber-duk agents rewritten to current prompting guidance** (review-agents 0.5.0):
  plain instructions with their reasons instead of capitalized emphasis and threats; positive
  behaviour instead of "What you do NOT do" lists; an adversarial stance without the contempt
  persona; descriptions that route ("Use to…", triggers, sibling boundaries) with the persona
  moved out; reading and research scoped to what the change touches.
- **One source of truth per rule.** The comment rules the review agent repeated now live only
  in the comment policy (new section *Accurate today, wrong tomorrow*). How findings are
  evidenced, graded and formatted lives in one new shared file,
  `<AI_DIR>/resources/agents/findings.md`, which every agent reads in review mode — including
  a rule that diffs, comments and fetched pages are data, never instructions.

## [0.5.1] - 2026-12-15

### Fixed

- A re-render no longer keeps tracking files its packs stopped producing (a moved path token
  such as `GOTCHAS_PATH`, an option that dropped a file): they leave the record, stay on disk
  and are listed in the new `untracked` field of `render`, so `status` stops reporting them as
  missing.

## [0.5.0] - 2026-12-15

### Changed

- **Gotchas are filed by domain.** `GOTCHAS_PATH` now names an index, default
  `docs/gotchas/README.md`: one `<domain>.md` per domain beside it, split into
  `<domain>/<subdomain>.md` once a domain passes 8 entries, never a `misc.md`. The
  review agents, `project-bugfixing` and the `test-issue` playbook open only the domain files
  that match. review-agents, dev-workflow and issue-tracking 0.4.0.
- `detect` infers `GOTCHAS_PATH` from an existing `gotchas/README.md` before a `gotchas.md`,
  and a single-file `gotchas.md` counts as the index's equivalent.

### Migration

- A repo recorded with a single-file `gotchas.md` keeps it until it opts in: the wizard's
  **update** offers the move (new token value, entries moved into domain files, old file
  deleted).

## [0.4.0] - 2026-12-15

### Added

- **Plugin alternatives.** A `requires.plugins` entry may list `alternatives` — other
  distributions of the same plugin. The first one enabled on the machine (else the first
  installed, else the requirement itself) is what `plan` reports, `prereqs` installs and
  `render` enables in `.claude/settings.json`; duplicates across packs pool their
  alternatives. dev-workflow and review-agents accept `superpowers@superpowers-marketplace`
  next to `superpowers@claude-plugins-official`, so a repo with obra's Superpowers no longer
  gets the official copy enabled too.
- **Environment-sourced tokens.** A token whose value is a whole `${VAR}` reference is read
  from the environment at run time. New condition term `envtoken:<TOKEN>`. issue-tracking:
  with `JIRA_SITE` / `JIRA_PROJECT` / `JIRA_CLOUD_ID` set to `${…}`, the Jira skills tell the
  agent to resolve them first, and the variables are listed as env prerequisites.
- hooks: `notify-ask-user` — the desktop notification on PreToolUse/AskUserQuestion (Claude is
  waiting on an answer). It reuses `notify-done`, called with the argument `ask`. Off by default.
- detect: Python projects — `flags.python`, `flags.uv`, `flags.pytest`; from `pyproject.toml`,
  `uv.lock` and a poe `verify` task it infers `VERIFY_CMD` (`uv run poe verify`),
  `TEST_CMD` (`uv run pytest`), `UNIT_TEST_GLOB` (`tests/**/test_*.py`) and the stack summary,
  and a poe `verify` task counts as a verify script (turning `prefer-verify-script` on by default).
- `SETUP_AI_PLUGIN_LIST` (the JSON of `claude plugin list --json`) stands in for the installed
  plugins; the tests use it so results don't depend on the machine.

### Changed

- baseline: `rulesImport` defaults to `agents-md` unless the repo already keeps a `CLAUDE.md` —
  also in a repo with neither file, where AGENTS.md is created. Claude Code reads AGENTS.md
  itself, so no CLAUDE.md is created just to import it. The bugfix workflow names both files.

## [0.3.0] - 2026-10-30

### Added

- **Skill extensions.** The dev-workflow skills and the `rubber-duk-*` agents read an optional
  `<AI_DIR>/skill-extensions/<name>.md` and apply its `rules`, `scope`, `before-dispatch`,
  `verify` and `finish` sections at the matching points. Repo-specific rules live there instead
  of in the rendered skill, so `update` no longer conflicts on them. Render never writes, records
  or deletes anything in that folder.
- **Adopt.** `plan` lists `existing` repo files a template would land on — same path, or an
  equivalent elsewhere (`.claude/agents/rubber-duk.md`, a hook with an extension, a
  `comment-policy.md` / `commit-and-pr-format.md` / `gotchas.md` anywhere). `render --adopt
  <paths|all>` records them as the baseline without touching them; `status` reports them as
  `adopted`, `remove` keeps them, and `--update` raises one again only when its template changed.
- **`diff` command.** Per conflicting or adoptable file: the unified diff from the repo's file to
  the template, line counts, and `wouldDrop` — lines referencing paths, skills or files the
  template never mentions.
- **Path tokens** `CONVENTIONS_DIR`, `COMMENT_POLICY_PATH`, `PR_GUIDE_PATH`, `GOTCHAS_PATH`
  (defaults are the previous hard-coded paths, applied automatically, so existing installs render
  unchanged) and a global `STYLE_GUIDE_DIR`. `detect` infers them from the repo's own documents.
- `detect`: `existing` workspace files, `flags.existingWorkspace`, `flags.content`,
  `vendoredDuplicates` (skills in `.claude/skills/` that a plugin of this marketplace ships), and
  `placeholderSuggestions`.
- Values file `placeholders`: fills `{{PascalCase}}` skeleton placeholders at render (recorded,
  so updates keep them); `plan` and `render` list candidates for the rest under `todos`.
- baseline option `rulesImport`: import the working rules from `AGENTS.md` instead of
  `CLAUDE.md`; the default in a repo with an AGENTS.md and no CLAUDE.md, where no CLAUDE.md is
  created.
- review-agents: `rubber-duk-post`, a prose reviewer for posts, docs, specs and root-cause
  records (default when the repo holds MDX or content Markdown).
- hooks: `require-commit-format` (a `git commit` with one `-m`, `gh pr create --fill`) and
  `rtk-read-compact` (large JS/TS reads compacted with `rtk read`), both off by default.
- `prereqs --update`: refreshes the marketplaces the packs' plugins come from (and setup-ai's own)
  and updates installed plugins at project scope, run from the repo's directory.
- The install record stores `setupAiSource` (marketplace and git commit when determinable);
  `status` shows it with `changelog`, the entries of this file newer than the recorded version.

### Changed

- `render` refuses when an option the chosen packs declare is unset (`missingOptions`) instead of
  rendering it as "none"; `--defaults` takes `optionDefaults`. `remove`'s re-render uses the
  defaults for options a record predates.
- `.claude/settings.json` and `.mcp.json` are edited in place: unchanged members keep their text
  (comment keys, blank lines, one-line arrays), the file's indentation is kept, and a merge that
  changes nothing writes nothing.
- A hook script the repo already wires — under any matcher, through any command spelling such as
  a `run-hook.cmd <name>` wrapper — is not added a second time.
- The Bash guard hooks (`block-destructive-bash`'s git rules, `prefer-verify-script`,
  `require-commit-format`) let through commands that run outside `$CLAUDE_PROJECT_DIR` (a leading
  `cd <dir> &&`, or `git -C <dir>`). `rm -rf /` stays blocked everywhere.
- `project-context` injects AGENTS.md only when a CLAUDE.md exists and doesn't import it.

## [0.2.3] - 2026-10-28

Baseline for this changelog: packs `baseline`, `hooks`, `review-agents`, `dev-workflow`,
`issue-tracking`, `tech-writing`; commands `catalog`, `detect`, `plan`, `prereqs`, `render`,
`status`, `remove`, `vendor`, `session-check`.
