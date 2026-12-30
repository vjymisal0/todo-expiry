# todo-expiry

[![npm version](https://img.shields.io/npm/v/todo-expiry.svg)](https://www.npmjs.com/package/todo-expiry)
[![npm downloads](https://img.shields.io/npm/dm/todo-expiry.svg)](https://www.npmjs.com/package/todo-expiry)
[![CI](https://github.com/vjymisal0/todo-expiry/actions/workflows/ci.yml/badge.svg)](https://github.com/vjymisal0/todo-expiry/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Fail CI when `TODO` or `FIXME` comments with due dates expire.

No dependencies. Works across common text/code files.

## Usage

```sh
npx todo-expiry
```

Check specific paths:

```sh
npx todo-expiry src README.md
```

## Supported comment formats

```js
// TODO[2026-01-31] remove fallback after migration
// FIXME due: 2026-01-31 handle retry edge case
// TODO expires 2026-01-31 delete temporary workaround
// TODO: 2026-01-31 remove feature flag
// TODO(vijay): 2026-01-31 or TODO(2026-01-31) or TODO [2026-01-31]
```

The words `due`, `by`, `expires`, `expire` and `until` work anywhere in the comment. If a comment has several, the last date counts.

If the date is before today, `todo-expiry` prints the file and line, then exits with code `1`. A comment still passes on the date itself. A date that does not exist, such as `2026-02-31`, fails as `invalid date`.

## CI example

```json
{
  "scripts": {
    "check:todos": "todo-expiry"
  }
}
```

## Why

Normal TODO scanners list every TODO. This tool only cares about promises with dates, so teams can add temporary workarounds without letting them silently become permanent.

## CLI

The `todo-expiry` CLI finds dated `TODO` and `FIXME` comments and fails when their due dates have passed.

```sh
npx todo-expiry test --today 2026-01-01
```

- `--today YYYY-MM-DD`, or `--today=YYYY-MM-DD`: the date to compare with. The default is today in UTC.
- `--help`, `-h`: print the usage.
- `--`: treat everything after it as a path.

A path that does not exist or an unknown option is an error, with exit code `1`.

In a folder, it reads `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.json`, `.md`, `.css`, `.scss`, `.html`, `.py`, `.go`, `.rs`, `.java`, `.rb`, `.php`, `.sh`, `.yml` and `.yaml` files, and skips `.git`, `node_modules`, `dist`, `build`, `coverage` and `.next`. A file you name yourself is read whatever its type.

## Limitations

It reports comment deadlines; it does not track tickets or project-management systems.

## License

MIT

## Support

[Sponsor this project on GitHub](https://github.com/sponsors/vjymisal0) or [buy me a coffee](https://buymeacoffee.com/vjymisal0).
