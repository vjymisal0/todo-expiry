import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const cli = path.resolve('bin/todo-expiry.js');

async function fixture(text) {
  const dir = await mkdtemp(path.join(tmpdir(), 'todo-expiry-'));
  await writeFile(path.join(dir, 'sample.js'), text);
  return dir;
}

test('prints help', () => {
  const result = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage: todo-expiry/);
});

test('passes when dated todo is not expired', async () => {
  const dir = await fixture('// TODO[2099-01-01] later\n');
  const result = spawnSync(process.execPath, [cli, '.', '--today', '2026-01-01'], { cwd: dir, encoding: 'utf8' });
  assert.equal(result.status, 0);
});

test('fails when dated todo is expired', async () => {
  const dir = await fixture('// FIXME due: 2020-01-01 remove hack\n');
  const result = spawnSync(process.execPath, [cli, '.', '--today', '2026-01-01'], { cwd: dir, encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.js:1 expired 2020-01-01/);
});

function run(cwd, ...args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8', timeout: 5000 });
}

for (const [name, args, message] of [
  ['a path that does not exist', ['scr'], /todo-expiry: no such file or folder: scr/],
  ['one missing path among good ones', ['.', 'scr'], /no such file or folder: scr/],
  ['an unknown option', ['--tody', '2099-01-01'], /unknown option: --tody/],
  ['--today without a date', ['--today'], /--today must be YYYY-MM-DD/],
  ['--today with a date that does not exist', ['--today', '2026-02-31'], /--today must be YYYY-MM-DD/],
]) {
  test(`fails on ${name}, instead of checking nothing`, async () => {
    const result = run(await fixture('// nothing here\n'), ...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, message);
    assert.equal(result.stdout, '');
  });
}

test('accepts --today=YYYY-MM-DD', async () => {
  const dir = await fixture('// TODO[2030-01-31] later\n');
  assert.equal(run(dir, '.', '--today=2030-01-31').status, 0);
  assert.match(run(dir, '.', '--today=2030-02-01').stderr, /expired 2030-01-31/);
});

test('checks a path that starts with a dash after --', async () => {
  const dir = await fixture('');
  await writeFile(path.join(dir, '-notes.md'), 'TODO[2020-01-01] x\n');
  assert.match(run(dir, '--', '-notes.md').stderr, /-notes\.md:1 expired 2020-01-01/);
});

for (const comment of [
  'TODO[2020-01-31] a', 'TODO [2020-01-31] a', 'TODO[JIRA-1 2020-01-31] a', 'TODO(2020-01-31) a', 'TODO(vijay, 2020-01-31): a',
  'TODO: 2020-01-31 a', 'TODO(vijay): 2020-01-31 a', 'fixme : 2020-01-31 a', 'TODO a due 2020-01-31', 'FIXME due: 2020-01-31',
  'TODO by 2020-01-31', 'TODO until 2020-01-31', 'TODO expires 2020-01-31', 'TODO expire 2020-01-31', 'TODO expires on 2020-01-31',
  'TODO overdue 2020-01-31', 'TODO due 2010-01-01, moved, due 2020-01-31',
]) {
  test(`reads the date in "${comment}"`, async () => {
    const dir = await fixture(`// ${comment}\n`);
    assert.match(run(dir, '.', '--today', '2020-02-01').stderr, /sample\.js:1 expired 2020-01-31/);
    assert.equal(run(dir, '.', '--today', '2020-01-31').status, 0);
  });
}

for (const comment of ['TODO standby 2020-01-31', 'TODO see the 2020-01-31 notes', 'TODO: later', 'METHODTODO[2020-01-31]', 'TODO: 2020-01-310']) {
  test(`finds no deadline in "${comment}"`, async () => {
    assert.equal(run(await fixture(`// ${comment}\n`), '.', '--today', '2026-01-01').status, 0);
  });
}

test('reads each comment on a line separately', async () => {
  const result = run(await fixture('// TODO[2020-01-01] a TODO: 2020-01-02 b FIXME by 2099-01-01 c\n'), '.', '--today', '2026-01-01');
  assert.deepEqual(result.stderr.match(/expired \S+/g), ['expired 2020-01-01', 'expired 2020-01-02']);
});

test('fails on a deadline that is not a real date', async () => {
  const result = run(await fixture('// TODO' + '[2099-02-31] a\n'), '.', '--today', '2026-01-01');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.js:1 invalid date 2099-02-31 /);
});

for (const [name, text] of [['spaces', `TODO by${' '.repeat(200_000)}`], ['markers', 'TODO['.repeat(40_000)], ['keywords', `TODO ${'by '.repeat(70_000)}`]]) {
  test(`stays fast on a long line of ${name}`, async () => {
    assert.equal(run(await fixture(`// ${text}\n`), '.').status, 0);
  });
}
