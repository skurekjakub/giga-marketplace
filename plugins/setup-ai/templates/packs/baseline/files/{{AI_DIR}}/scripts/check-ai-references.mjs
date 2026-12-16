#!/usr/bin/env node
/**
 * Checks every cross-reference in the repository's markdown — agent
 * instructions, skills, `{{AI_DIR}}/` and docs — and exits 1 with one line per
 * broken reference:
 *
 * - a working-rule ID (`wr:<id>`) names a rule defined in the working rules,
 *   and no ID is defined twice;
 * - an `@`-import in AGENTS.md or CLAUDE.md names an existing file;
 * - a relative markdown link resolves;
 * - a `[[slug]]` names a feature constitution;
 * - a file path quoted in backticks exists, resolved from the repo root, the
 *   quoting file's folder or its skill's folder.
 *
 * Journals (the specs, plans and notes inside feature-constitution,
 * refactoring, bugfixes, followups and analysis folders) record intent,
 * including files that don't exist yet: only their links and `[[slug]]`s are
 * checked. A journal folder's README.md describes what exists and is checked
 * in full.
 *
 * Skipped: git-ignored and machine-local paths (`*.local.*`, `.env*`);
 * markdown inside dependency, build and tool-cache folders and agent scratch (`.superpowers`);
 * paths into dependency and build folders; site-absolute links (`/docs/x`);
 * paths holding a placeholder (`<slug>`, `*`, `NNN`); the optional
 * skill-extension files; skills installed from another repository
 * (skills-lock.json); fenced code blocks.
 *
 * Usage: node {{AI_DIR}}/scripts/check-ai-references.mjs [repo root]
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';

const AI_DIR = '{{AI_DIR}}';
const RULES_FILE = `${AI_DIR}/agent-working-rules.md`;
const CONSTITUTION_DIR = `${AI_DIR}/feature-constitution`;
const JOURNAL_DIRS = ['feature-constitution', 'refactoring', 'bugfixes', 'followups', 'analysis'].map((d) => `${AI_DIR}/${d}/`);
const OPTIONAL_PREFIX = `${AI_DIR}/skill-extensions/`;
const SKIPPED_DIRS = new Set(['.git', 'node_modules', '.venv', 'venv', '.cache', 'cache', 'dist', 'build', 'out', 'coverage',
  '.superpowers', '.pytest_cache', '.ruff_cache', '.mypy_cache', '.import_linter_cache', '__pycache__', '.tox']);

const RULE_DEFINITION = /^\s*- \[(wr:[a-z0-9-]+)\]/gm;
const RULE_CITATION = /\bwr:[a-z0-9]+(?:-[a-z0-9]+)*/g;
const IMPORT_LINE = /^@(\S+)\s*$/gm;
const MARKDOWN_LINK = /\]\(([^)\s]+)\)/g;
const SLUG_LINK = /\[\[([a-z0-9][a-z0-9-]*)\]\]/g;
const BACKTICK_SPAN = /`([^`\s]+)`/g;
const FENCED_BLOCK = /^\s*```[\s\S]*?^\s*```/gm;
const LINK_WITH_CODE_TEXT = /\[`[^`]*`\]/g;
const FILE_PATH = /^[\w.@-][\w.@/-]*\/[\w.@-]+\.[a-z0-9]{1,5}$/i;
const PLACEHOLDER = /[<>*{}$…]|NNN|YYYY/;
const MACHINE_LOCAL = /(^|\/)([^/]+\.local(\.[a-z0-9]+)?|\.env(\.[^/]*)?)$/i;

const root = resolve(process.argv[2] ?? '.');
const rel = (abs) => relative(root, abs).split(sep).join('/');
const read = (f) => readFileSync(join(root, f), 'utf8');
const inSkippedDir = (p) => SKIPPED_DIRS.has(p.split('/')[0]);
const isJournal = (f) => JOURNAL_DIRS.some((d) => f.startsWith(d)) && basename(f) !== 'README.md';

/** Every markdown file under `dir`, as repo-relative paths, skipping build and dependency folders. */
function markdownFiles(dir) {
  if (!existsSync(dir)) return [];
  if (statSync(dir).isFile()) return dir.endsWith('.md') ? [rel(dir)] : [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return SKIPPED_DIRS.has(e.name) ? [] : markdownFiles(join(dir, e.name));
    return e.name.endsWith('.md') ? [rel(join(dir, e.name))] : [];
  });
}

/** Folders of skills installed from another repository (skills-lock.json), which this repo doesn't maintain. */
function thirdPartySkillDirs() {
  const lock = join(root, 'skills-lock.json');
  if (!existsSync(lock)) return [];
  return Object.keys(JSON.parse(readFileSync(lock, 'utf8')).skills ?? {}).map((name) => `.claude/skills/${name}/`);
}

/** The subset of `paths` git ignores; empty outside a git work tree. */
function gitIgnored(paths) {
  if (!paths.length) return new Set();
  try {
    const out = execFileSync('git', ['check-ignore', '--stdin'], { cwd: root, input: paths.join('\n'), encoding: 'utf8' });
    return new Set(out.split('\n').filter(Boolean));
  } catch (err) {
    return new Set(String(err.stdout ?? '').split('\n').filter(Boolean));
  }
}

/** The slugs of every feature constitution (`<domain>/<slug>/` folders). */
function constitutionSlugs() {
  const dir = join(root, CONSTITUTION_DIR);
  if (!existsSync(dir)) return new Set();
  const subdirs = (d) => readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory());
  return new Set(subdirs(dir).flatMap((domain) => subdirs(join(dir, domain.name)).map((e) => e.name)));
}

/** The folders a path quoted in `file` may be relative to: the repo root, the file's folder, and its skill's folder. */
function bases(file) {
  const skill = file.match(/^\.claude\/skills\/[^/]+/)?.[0];
  return [root, join(root, dirname(file)), ...(skill ? [join(root, skill)] : [])];
}

const thirdParty = thirdPartySkillDirs();
const files = markdownFiles(root).filter((f) => !thirdParty.some((d) => f.startsWith(d)));
const slugs = constitutionSlugs();
const errors = [];

const defined = new Set();
if (existsSync(join(root, RULES_FILE))) {
  for (const [, id] of read(RULES_FILE).matchAll(RULE_DEFINITION)) {
    if (defined.has(id)) errors.push(`${RULES_FILE}: rule ID ${id} is defined twice`);
    defined.add(id);
  }
}

const paths = [];
for (const file of files) {
  const journal = isJournal(file);
  const text = read(file).replace(FENCED_BLOCK, '');
  const prose = text.replace(LINK_WITH_CODE_TEXT, '[]');
  if (!journal) {
    for (const [id] of text.matchAll(RULE_CITATION)) {
      if (!defined.has(id)) errors.push(`${file}: cites ${id}, which ${RULES_FILE} does not define`);
    }
  }
  for (const [, slug] of prose.replace(BACKTICK_SPAN, '').matchAll(SLUG_LINK)) {
    if (!slugs.has(slug)) errors.push(`${file}: links [[${slug}]], which names no folder in ${CONSTITUTION_DIR}/<domain>/`);
  }
  if (/^(AGENTS|CLAUDE)\.md$/.test(file)) {
    for (const [, target] of text.matchAll(IMPORT_LINE)) paths.push({ file, target, from: [root] });
  }
  for (const [, target] of prose.replace(BACKTICK_SPAN, '').matchAll(MARKDOWN_LINK)) {
    if (/^[a-z][a-z0-9+.-]*:|^[#/]/i.test(target)) continue;
    paths.push({ file, target: decodeURI(target.split('#')[0]), from: [join(root, dirname(file))] });
  }
  if (journal) continue;
  for (const [, span] of prose.matchAll(BACKTICK_SPAN)) {
    if (FILE_PATH.test(span)) paths.push({ file, target: span, from: bases(file) });
  }
}

const checkable = paths.filter((p) => p.target && !PLACEHOLDER.test(p.target) && !MACHINE_LOCAL.test(p.target)
  && !inSkippedDir(p.target) && !p.target.startsWith(OPTIONAL_PREFIX));
const ignored = gitIgnored([...new Set(checkable.flatMap((p) => p.from.map((b) => rel(resolve(b, p.target)))))]);
for (const { file, target, from } of checkable) {
  const candidates = from.map((b) => resolve(b, target));
  if (candidates.some((c) => existsSync(c) || ignored.has(rel(c)))) continue;
  errors.push(`${file}: references ${target}, which does not exist`);
}

for (const line of new Set(errors)) console.error(line);
if (errors.length) process.exit(1);
console.log(`ai references ok: ${files.length} markdown files, ${defined.size} rule IDs`);
