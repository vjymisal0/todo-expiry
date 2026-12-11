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
```

If the date is older than today, `todo-expiry` prints the file and line, then exits with code `1`.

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

## License

MIT

## API

The `todo-expiry` CLI finds dated `TODO` and `FIXME` comments and fails when their due dates have passed.

```sh
npx todo-expiry test --today 2026-01-01
```

## Limitations

It reports comment deadlines; it does not track tickets or project-management systems.

## Support

[Sponsor this project on GitHub](https://github.com/sponsors/vjymisal0) or [buy me a coffee](https://buymeacoffee.com/vjymisal0).
