# setup-ai pack format

The engine is `plugins/setup-ai/scripts/` (`workspace.mjs` entry, `lib/`, `commands/`); this file describes what it reads.
When they disagree, the engine wins — fix this file.

## `pack.json`

```jsonc
{
  "name": "review-agents",            // == folder name
  "version": "0.1.0",                 // bump on every change (session-check compares it)
  "title": "…", "summary": "…",       // shown in the wizard's pack menu
  "requires": {
    "packs": ["review-agents"],       // auto-pulled in by resolvePacks()
    "plugins": [{ "id": "frontend-design@claude-plugins-official",
                  "marketplace": { "name": "claude-plugins-official", "repo": "anthropics/claude-plugins-official" },
                  "when": "option:agents=rubber-duk-frontend", "why": "…" }],
    "vendorSkills": [{ "source": "vercel-labs/agent-skills", "skills": ["web-design-guidelines"], "when": "…", "why": "…" }],
    "cli": [{ "name": "jq", "when": "…", "why": "…", "optional": false }],
    "env": [{ "name": "JIRA_API_TOKEN", "when": "…", "why": "…" }]   // presence only; values never read
  },
  "recommends": ["hooks"],            // offered, not forced
  "options": {
    "hooks":   { "type": "multi",  "prompt": "…", "choices": [{ "value": "…", "label": "…", "description": "…", "default": true }, { "value": "…", "defaultWhen": "detect:prettier" }] },
    "profile": { "type": "single", "prompt": "…", "defaultFrom": "detect", "key": "profile", "choices": [ … ] }
  },
  "tokens": { "PACK_TOKEN": { "prompt": "…", "default": "…", "infer": "…" } },   // pack-only tokens
  "fileConditions": { "dot-claude/hooks/notify-done": "option:hooks=notify-done" }, // path-prefix → condition
  "appends": [{ "to": "CLAUDE.md", "text": "@{{AI_DIR}}/agent-working-rules.md", "create": "# {{PROJECT_NAME}}\n\n", "when": "…" }],
  "settings": { "hooks": { "PreToolUse": [{ "@when": "option:hooks=x", "matcher": "Bash", "hooks": [ … ] }] } },
  "mcp": { "{{JIRA_MCP_SERVER}}": { "@when": "…", "type": "stdio", "command": "npx", "args": [ … ], "env": { "TOKEN": "${TOKEN}" } } },
  "todo": [{ "when": "option:…", "text": "manual step shown after render" }]
}
```

- **Option keys are one global namespace** across all packs (the values file has a single
  `options` object). The engine refuses to load when two packs declare the same key, so
  name them for the pack (`issueSkills`, `writingSkills`), not generically (`skills`).
- `mcp` servers are merged into the target's `.mcp.json` (committed): secrets **must** be
  `${VAR}` references, with the variable listed in `requires.env`.

- `requires.plugins` → the wizard installs them at project scope and `render` writes `enabledPlugins` (+ `extraKnownMarketplaces` for non-official marketplaces) into the target's `.claude/settings.json`. An entry may list `alternatives` (`[{ id, marketplace }]`, other distributions of the same plugin): the first enabled on the machine, else the first installed, else the entry itself is used everywhere; duplicates across packs pool their alternatives. `SETUP_AI_PLUGIN_LIST` (JSON of `claude plugin list --json`) overrides the installed-plugin lookup — tests set it.
- `requires.vendorSkills` → `npx skills add <source> --skill … -a claude-code -y --copy` (Node ≥ 22.20). `--skill` takes the SKILL.md `name:`, not the folder.
- `requires.cli` → only checked and reported (plan, session-check); nothing installs CLIs. On `platform:win32`, `bash` means Git Bash.
- The wizard shows the merged prerequisites of the chosen packs and asks yes/no before installing anything; no aborts the install.
- `appends` add text once (skipped when already present) — use them for files the user already owns (`CLAUDE.md`, `.gitignore`). Never ship those as `files/`.
- `settings` is deep-merged; user values win; `@when` entries are dropped when false and empty arrays pruned.
- `remove` is the inverse, driven by the install record: it deletes the pack's files still as rendered, takes out the appends the record says the engine wrote, removes the pack's hook commands and still-unchanged MCP servers, then re-renders the remaining packs with `--update`. Anything a pack writes must go through `files/`, `appends`, `settings` or `mcp` — a side channel (a hook script that writes files, an agent step) can't be removed. Add a remove round-trip assertion to the tests when you add a new kind of write.

## `files/**`

- Mirrors the target repo. Any `dot-<name>/` segment becomes `.<name>/` (`destRel()` in `lib/template.mjs`) — `dot-claude/`, `dot-github/`, … Never store a literal dot folder: a stored `.claude/skills` would load as live skills in this repo.
- Path segments may hold tokens: `files/{{AI_DIR}}/reminders.md`.
- Existing target files are never overwritten — `render` reports a conflict; `--overwrite` / `--update` decide.

## Markers inside files

| Marker | Meaning |
|---|---|
| `{{UPPER_SNAKE}}` | Filled at install from `values.tokens`. Left over = render error. Missing ones show in `plan.missingTokens`. |
| `{{PascalCase}}` / `{{camelCase}}` | Placeholder the user fills later — reported as a to-do, never an error |
| `<!-- @if cond -->` … `<!-- @endif -->` | Line-based conditional block (nestable). `# @if cond` / `# @endif` in shell/YAML. |
| `> **Template skill — fill in before use.** …` | Stripped at install (the whole blockquote) |
| `> **Adapt me.** …` | Kept — tells the repo owner to edit the installed file |

`${{ github.expr }}` (with spaces) is left alone — only unspaced `{{NAME}}` is a token.

**Condition grammar:** `pack:<name>` · `option:<key>` (non-empty) · `option:<key>=<value>` (multi: contains) · `profile:<name>` · `detect:<flag>` · `platform:win32` · `envtoken:<TOKEN>` (the token's value is a whole `${VAR}` reference). `!` negates a term, `+` ands, `|` ors (`+` binds tighter): `detect:vitest+option:agents=rubber-duk-tests`.

## Tokens and detection

- A token used by more than one pack goes in `templates/placeholders.json` (`prompt`, `default`, `infer`). Pack-only tokens go in that pack's `tokens`.
- `"autoDefault": true` (global tokens only) applies `default` when the values file omits the token, rendered against the other tokens. Use it when making an existing hard-coded path a token: the default is the old path, so repos installed before render unchanged. Convention-doc paths are tokens (`CONVENTIONS_DIR`, `COMMENT_POLICY_PATH`, `PR_GUIDE_PATH`, `GOTCHAS_PATH`, `STYLE_GUIDE_DIR`) — never hard-code `docs/conventions/…` in a template; a file the pack ships at such a path lives at `files/{{COMMENT_POLICY_PATH}}` etc.
- A new `detect:<flag>` or inferred token value means editing `detect()` in `lib/detect.mjs` (file-listing inferences in `lib/repo-scan.mjs`) — it must stay cheap and read-only (package.json, lockfiles, git remote, one `git ls-files`, a few `exists` checks).
- A new known-equivalent name for adopt (a file repos commonly keep under another name) goes in `equivalentsOf()` in `lib/repo-scan.mjs`.

## Skill extensions

- `<AI_DIR>/skill-extensions/` belongs to the repo owner: no pack may ship a file there (`buildFiles` throws), and render never records or deletes one.
- A workflow skill or agent that repo owners will want to extend reads `{{AI_DIR}}/skill-extensions/<name>.md` (a short "Project extensions" block at the top of Ground rules, or one line in an agent's required reading) and marks its points with `**Extension point \`<point>\`:**` — `rules`, `scope`, `before-dispatch`, `verify`, `finish`. Keep the marker to two lines.

## Hooks

- Vendored hook = extensionless bash in `files/dot-claude/hooks/`, wired as `{ "type": "command", "shell": "bash", "command": "bash \"${CLAUDE_PROJECT_DIR}/.claude/hooks/<name>\"" }` under an `@when` choice of `options.hooks`, plus its `fileConditions` entry.
- Plugin-level hooks (setup-ai's own) use exec form: `"command": "node", "args": ["${CLAUDE_PLUGIN_ROOT}/…"]` — no shell needed.
- Read payloads with `jq`; a guard must not fail open without it (see `block-destructive-bash`'s raw-payload fallback). Deny = exit 2 with the reason on stderr.
- A Bash guard enforcing *this project's* conventions carries `exit_if_outside_project` (copy it from `require-commit-format`) so a command that runs in another repo (`cd <dir> &&`, `git -C <dir>`, or a payload `cwd` outside `$CLAUDE_PROJECT_DIR`) passes. A guard against damage anywhere (`rm -rf /`) runs before it. `scripts/test/hooks.test.mjs` pipes payloads through the rendered hooks — add cases there.

## Verify

```bash
S=$(mktemp -d) && git -C "$S" init -q && echo '{"name":"t","scripts":{"test":"vitest run"}}' > "$S/package.json"
W=plugins/setup-ai/scripts/workspace.mjs
node $W catalog                                              # pack appears, JSON parses
node $W plan   --dest "$S" --packs <pack> --values v.json    # missingTokens, prerequisites, file plan
node $W render --dest "$S" --packs <pack> --values v.json    # ok: true, errors: []
grep -rnE '\{\{[A-Z][A-Z0-9_]*\}\}' "$S" --exclude-dir=.git  # must print nothing
node $W render --dest "$S" --packs <pack> --values v.json    # second run: unchanged, no overwrite
```

For a hook, also pipe a payload in and check the exit code:
`echo '{"tool_input":{"command":"git push --force"}}' | bash "$S/.claude/hooks/block-destructive-bash"; echo $?` → `2`.
