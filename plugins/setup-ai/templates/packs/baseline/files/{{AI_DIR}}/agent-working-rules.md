# Agent working rules

> **Adapt me.** Standing rulings for agents working
> in {{PROJECT_NAME}}. Edit freely: delete rules your team doesn't hold, add
<!-- @if option:rulesImport=agents-md -->
> the ones you keep repeating. This file is imported from `AGENTS.md`, so every
> session reads it.
<!-- @endif -->
<!-- @if !option:rulesImport=agents-md -->
> the ones you keep repeating. This file is imported from `CLAUDE.md`, so every
> session reads it.
<!-- @endif -->

Standing rulings the repository owner has given agents working in this
checkout. `git log` on this file is the only date a ruling carries, so read it
when a rule looks stale.

Every section is bullets. A bullet is one rule, its reason when the reason is
not obvious, and how to apply it. Each rule opens with a permanent ID in
brackets (`[wr:async-first]`): rewording a rule keeps its ID, and a deleted
rule's ID is never reused.

---

## 0. Rules and references

- [wr:cite-rule-by-id] **Cite a rule by its ID; never restate it.** A skill,
  agent, convention doc or skill extension that relies on a rule here names
  its ID (`wr:async-first`) and adds only how it applies the rule there. A
  restated copy drifts from the rule it copies. A rule something needs that
  isn't here yet is added here first, with a new ID.
- [wr:check-ai-references] **Run the reference check after every change.**
  `node {{AI_DIR}}/scripts/check-ai-references.mjs` checks every rule ID,
  `@`-import, markdown link, `[[slug]]` and quoted file path in the repo's
  markdown. A moved or renamed file breaks the docs that name it as surely
  as an edited doc does, so run it after code changes too, and fix what it
  reports before calling the change done. The verify command and CI run it
  as well.

## 1. Talking to the user

- [wr:bullets-not-paragraphs] **Bullets, never paragraphs, in the terminal reply.** Lead with the outcome
  on one line, then one fact per bullet. Anything that needs several sentences
  belongs in a file (spec, follow-up, commit body, PR description), where
  prose is still correct.
- [wr:plain-language] **Plain language first.** Say what breaks, what it means and why it matters
  before any `file:line` chain or type name. Say "throws" or "fails the build";
  never "loud-fail" or "eager-fail".
- [wr:no-gratuitous-counting] **No gratuitous counting.** File counts, line counts and "every member of
  the set" enumerations don't belong in replies, plans, audits or comments.
  Benchmarks, measured costs and thresholds a decision turns on stay, with
  their method.
- [wr:answer-at-end] **Answer at the end of the turn.** Do the tool work first, then reply in one
  text block.

## 2. Subagents, handoffs and scratch files

<!-- @if pack:dev-workflow -->
- [wr:handoff-before-compaction] **Before compaction, write a handoff** into the work's own journal folder —
  `{{AI_DIR}}/refactoring/NNN-<slug>/` for a refactor,
  `{{AI_DIR}}/bugfixes/NNN-<slug>/` for a fix,
  `{{AI_DIR}}/feature-constitution/<domain>/<slug>/` for a feature — as
  `<date>-handoff.md`, untracked: where the run is, what is running and where
  its output lands, next steps in order, decisions made, accumulated user
  instructions, scratchpad paths. The handoff belongs beside the spec and plan
  it hands off, not in a directory of its own.
- [wr:working-files-in-journal] **Working files go where the skill driving the work says**, which for every
  `superpowers:*` skill used by the workflows is that same journal folder —
  their upstream defaults under `docs/superpowers/` are overridden on every
  invocation, and a file left at the default is misplaced.
<!-- @endif -->
<!-- @if !pack:dev-workflow -->
- [wr:handoff-before-compaction] **Before compaction, write a handoff** file next to the work it hands off:
  where the run is, what is running and where its output lands, next steps in
  order, decisions made, accumulated user instructions, scratchpad paths.
<!-- @endif -->
<!-- @if pack:dev-workflow|pack:review-agents -->
- [wr:skill-extensions] **Repo-specific additions to a workflow skill or agent go in
  `{{AI_DIR}}/skill-extensions/<skill-or-agent-name>.md`**, never into the
  skill or agent file: they read that file at named points (`rules`, `scope`,
  `before-dispatch`, `verify`, `finish`), and a template update replaces the
  skill but never touches the extensions folder.
<!-- @endif -->
- [wr:scratch-in-cache] **Transient scratch** (lane reports, TSVs, command output, commit-message
  files) goes under `.cache/claude-scratch/<lane>/` (git-ignored), not the
  system temp directory, which may not survive the session.

## 3. Design rulings

- [wr:async-first] **Async-first.** When a function comes to depend on an
  async read, make the function itself async and await it up the chain,
  instead of blocking or caching around it. The flip belongs in whatever
  change needs it — never scope creep, never a follow-up. A sync escape hatch
  standing in for it (a preloaded snapshot, a sync-after-init accessor, a
  module-level cache) is the review finding. The one exception is a boundary
  this repo doesn't own.
- [wr:refactor-first] **Refactor first.** Before adding code, scan the touched area for
  duplication and fold it into a shared helper as part of the task.
- [wr:dedup-whole-tree] **Audit dedup against the whole tree.** For every hand-rolled helper a
  diff introduces (regex, pool, walker, formatter, parser), search the whole
  source tree for an existing equivalent, not just the feature's siblings.
  Report "checked, legitimately new" beside the misses.
- [wr:dead-is-dead] **Dead is dead, whatever the doc says.** An unreachable branch kept "for
  extensibility" goes, even when a doc says "dormant, do not delete". Record
  the doc's scenarios in the change's spec and commit message, then delete the
  code, the guard and the doc.

## 4. Comments and docblocks

<!-- @if pack:review-agents -->
`{{COMMENT_POLICY_PATH}}` is the policy; these corrections are
enforced on top of it:
<!-- @endif -->

- [wr:no-archaeology] **No archaeology, including comparative framing.** When
  code is removed, moved or replaced, delete every comment that mentions the
  old shape and describe the current state as if the code had always been this
  way. That rules out "X removed", "moved from", "was X", "replaces X",
  "mirrors the old contract", "now uses…", "kept for compatibility", and
  annotations marking where something was deleted. The diff and git log
  already record the change.
- [wr:test-phase-labels] **Test phases are labelled.** Each test body gets `// Arrange`, `// Act`,
  `// Assert` above the first statement of each phase (`// Act & Assert` when
  one expression; absent phase, no label; the label is the whole comment).
- [wr:comment-audits-fix-comments] **Comment audits fix comments only.** Naming, fixture and structure
  findings are reported and filed in one batch; the audit never fixes them.

## 5. Tests

- [wr:tests-own-fixtures] **No test asserts against shipped production data.** Tests own their
  fixtures; production content changes without anyone reading the test suite.

<!-- @if pack:tech-writing -->
## 6. Documentation content

- [wr:docs-no-version-notes] **Docs pages carry no version notes.** "Since version X" and upgrade
  effects go in a changelog entry via `docs-write-hotfix-notes` (fixes) or
  `docs-write-release-notes` (features). The page states current behaviour
  only. Read the style guides in `{{STYLE_GUIDE_DIR}}` before drafting prose.
<!-- @endif -->

## 7. Finishing a branch and deferred work

<!-- @if pack:dev-workflow -->
- [wr:finish-three-things] **A workflow branch finishes on three things:** the explainer artifact
  published, the PR opened, and a comment on the tracker issue linking both.
  Publish the explainer first so the PR body and the issue comment can carry
  its URL. The user reads the explainer instead of the diff.
- [wr:explainer-shape] **Explainer shape:** a broad summary of the changes, then a simplified
  explainer, then a thorough walkthrough, then a question-and-answer section
  for the user to test their understanding
  (`{{AI_DIR}}/resources/skills/explainer-contract.md`).
- [wr:deferred-work-written-down] **Deferred work is a standalone follow-up file**, never folded into a
  spec, plan, README or commit:
  `{{AI_DIR}}/followups/<area>/<YYYYMMDD>-<slug>.md` in the main checkout.
- [wr:followups-wait-for-moves] **Follow-ups from a move wait for the new paths**, so their locators
  resolve.
<!-- @endif -->
<!-- @if !pack:dev-workflow -->
- [wr:deferred-work-written-down] **Deferred work is written down, never folded into a spec, plan, README or
  commit** — as a follow-up file or a tracker issue.
<!-- @endif -->
- [wr:ask-deferred-shape] **When a run ends with a deferred-work list, ask which shape the user
  wants:** follow-up files or tracker issues.
<!-- @if pack:issue-tracking+option:issueSkills=file-jira-issue -->
  Jira issues are filed with the `file-jira-issue` skill.
<!-- @endif -->
<!-- @if pack:issue-tracking+option:issueSkills=file-github-issue -->
  GitHub issues are filed with the `file-github-issue` skill.
<!-- @endif -->

<!-- @if pack:tech-writing|pack:dev-workflow|pack:issue-tracking+option:issueSkills=test-issue -->
## 8. Tooling notes
<!-- @endif -->

<!-- @if pack:tech-writing -->
### Gemini second opinions via `agy`

- [wr:agy-invocation] `agy` runs a Gemini model headlessly. Newer models may post-date Claude's
  training data, so don't claim a model does not exist because you don't
  recognise its name. Invocation:
  `agy -p "$(cat prompt.txt)" --model <id> --mode plan --dangerously-skip-permissions --print-timeout 30m`,
  in the background.
- [wr:agy-plan-mode] **Always `--mode plan --dangerously-skip-permissions`, even with every file
  pasted into the prompt.** Print mode cannot show a permission prompt, so a
  tool call is auto-denied and the run exits 0 having printed nothing.
<!-- @endif -->

<!-- @if pack:dev-workflow|pack:issue-tracking+option:issueSkills=test-issue -->
### agent-browser

- [wr:agent-browser-modifiers] `press Alt+r` delivers a proper keydown with the modifier set.
  `keydown Alt` followed by `keydown t` does not: `altKey` and `repeat` are
  always false. For autorepeat or modifier-hold checks, dispatch a synthetic
  `KeyboardEvent` via `eval --stdin` with the flags set, or rely on the e2e
  suite.
<!-- @endif -->
