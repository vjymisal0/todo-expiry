# Changelog

## 0.2.0

This version finds deadlines that earlier versions skipped, so a check that passed before may now fail.

- A path that does not exist is now an error. Before, a mistyped path checked nothing and passed.
- An unknown option is now an error. Before, it was treated as a path and ignored.
- `--today=2026-01-31` now works. Before, it was ignored.
- Reads more comments: `TODO: 2026-01-31`, `TODO(2026-01-31)`, `TODO(name): 2026-01-31`, `TODO [2026-01-31]` and `expires on 2026-01-31`.
- A date that does not exist, such as `2026-02-31`, is reported as `invalid date` and fails.
- `by` and the other words must be whole words, so "standby 2026-01-31" is no longer a deadline.
- Several comments on one line are all checked.
- Lines with very long runs of spaces no longer take seconds to check.

## 0.1.6

- README follows the package standard: badges, a CLI section, then License and Support.
- CI tests Node 18, 20, 22 and 24, matching `engines`.

## 0.1.5

- Set the npm `author` field to Vijay Misal (https://github.com/vjymisal0).

## 0.1.2

- Expanded API documentation and documented limitations.

## 0.1.0

- Documented package metadata and release baseline.
