#!/usr/bin/env node
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', '.next']);
const TEXT_EXTS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.json', '.md', '.css', '.scss', '.html', '.py', '.go', '.rs', '.java', '.rb', '.php', '.sh', '.yml', '.yaml']);

function help() {
  console.log(`Usage: todo-expiry [path ...] [--today YYYY-MM-DD]\n\nFinds TODO/FIXME comments with dates like TODO[2026-01-31], TODO: 2026-01-31 or FIXME due 2026-01-31 and fails when they are expired.\nWithout --today, today's date in UTC is used.`);
}

function isRealDate(date) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

function parseArgs(argv) {
  const args = { paths: [], today: new Date().toISOString().slice(0, 10) };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') return { help: true };
    if (arg === '--') {
      args.paths.push(...argv.slice(i + 1));
      break;
    }
    if (arg === '--today') args.today = argv[++i];
    else if (arg.startsWith('--today=')) args.today = arg.slice('--today='.length);
    else if (arg.startsWith('-')) throw new Error(`unknown option: ${arg}`);
    else args.paths.push(arg);
  }
  if (args.paths.length === 0) args.paths.push('.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(args.today) || !isRealDate(args.today)) throw new Error('--today must be YYYY-MM-DD');
  return args;
}

async function* files(input) {
  const info = await stat(input);
  if (info.isFile()) {
    yield input;
    return;
  }
  if (!info.isDirectory()) return;
  for (const entry of await readdir(input, { withFileTypes: true })) {
    if (entry.isDirectory() && SKIP_DIRS.has(entry.name)) continue;
    const child = path.join(input, entry.name);
    if (entry.isDirectory()) yield* files(child);
    else if (entry.isFile() && TEXT_EXTS.has(path.extname(entry.name))) yield child;
  }
}

const MARKER = /\b(?:TODO|FIXME)\b/gi;
// Right after the marker: [.. date ..], (.. date ..), ": date" or "(name): date".
const ATTACHED = /^\s*(?:[[(][^\])]*?|(?:\([^)]*\)\s*)?:\s*)(\d{4}-\d{2}-\d{2})(?!\d)/;
// Anywhere later in the comment. The last one wins.
const WORDED = /\b(?:(?:over)?due|by|expires?|until)(?:\s+on)?\s*(?::\s*)?(\d{4}-\d{2}-\d{2})(?!\d)/gi;

function findDeadlines(line) {
  const starts = [...line.matchAll(MARKER)].map((match) => match.index + match[0].length);
  return starts.flatMap((start, i) => {
    const comment = line.slice(start, starts[i + 1]);
    const date = ATTACHED.exec(comment)?.[1] ?? [...comment.matchAll(WORDED)].at(-1)?.[1];
    return date ? [date] : [];
  });
}

function findProblems(text, file, today) {
  return text.split(/\r?\n/).flatMap((line, index) =>
    findDeadlines(line).flatMap((date) => {
      const problem = !isRealDate(date) ? 'invalid date' : date < today ? 'expired' : null;
      return problem ? [`${file}:${index + 1} ${problem} ${date} ${line.trim()}`] : [];
    }),
  );
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) { help(); process.exit(0); }
  for (const input of args.paths) {
    if (!(await stat(input).catch(() => null))) throw new Error(`no such file or folder: ${input}`);
  }
  const hits = [];
  for (const input of args.paths) {
    for await (const file of files(path.resolve(input))) {
      const text = await readFile(file, 'utf8').catch(() => '');
      hits.push(...findProblems(text, path.relative(process.cwd(), file) || file, args.today));
    }
  }
  if (hits.length) {
    for (const hit of hits) console.error(hit);
    process.exit(1);
  }
  console.log('todo-expiry: no expired TODO/FIXME dates');
} catch (error) {
  console.error(`todo-expiry: ${error.message}`);
  process.exit(1);
}
