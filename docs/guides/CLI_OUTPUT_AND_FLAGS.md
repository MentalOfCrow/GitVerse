# CLI Output, Flags and Colour

This guide covers the output modes of the `gitverse` Go CLI: command syntax, the
available flags, terminal colour handling and the `NO_COLOR` environment variable.
It complements the short [CLI reference](../CLI_REFERENCE.md).

## Command syntax

```text
gitverse [username] [flags]
```

- With a `username`, GitVerse reports that GitHub account.
- With no username, GitVerse uses the account signed in to GitHub CLI. If you are
  not signed in, run `gh auth login` or pass a username explicitly.
- Flags may appear before or after the username — `gitverse torvalds --json` and
  `gitverse --json torvalds` are equivalent.
- At most one username is accepted.

## Flag reference

| Flag | Effect |
| --- | --- |
| `--all` | Include the archive, every highlight and each badge's notes in the text report. |
| `--json` | Print the report as structured JSON instead of human-readable text. |
| `--no-color` | Force plain text output, even on a colour-capable terminal. |
| `--version` | Print the build version and exit. |
| `--help` | Print usage and exit. |

### `--json`

`--json` emits the same report data in machine-readable form, intended for
scripts and CI pipelines. It bypasses text rendering entirely, so colour and
`--all` do not affect the JSON output.

```bash
gitverse --json torvalds > profile.json
```

### `--all`

The default text report is a summary. `--all` also lists the archive, every
highlight and the notes attached to each badge. It only changes the text report.

## Terminal colour and accessibility

Colour is enabled only when **all** of the following are true:

1. output is going to a terminal (not a pipe or a file);
2. the terminal reports that it supports colour;
3. `--no-color` was not passed; and
4. the `NO_COLOR` environment variable is unset or empty (any non-empty value,
   including `0`, disables colour).

This means redirected output and CI logs are plain text by default. To force
plain text on an interactive terminal:

```bash
gitverse --no-color
# or
NO_COLOR=1 gitverse
```

`NO_COLOR` is the conventional environment variable for applications that
support it; `--no-color` is the per-command equivalent. Both exist so that
screen readers, log viewers and other tools never receive ANSI escape sequences
unexpectedly.

## Examples

```bash
# Report the account signed in to gh
gitverse

# Report a specific user in compact plain text
gitverse --no-color torvalds

# Full text report with archived and internal entries
gitverse --all torvalds

# Machine-readable output for a pipeline
gitverse --json torvalds

# Version and help
gitverse --version
gitverse --help
```

## Troubleshooting

- **"no username given and not signed in to GitHub CLI"** — run `gh auth login`,
  or supply a username.
- **"is not a GitHub username"** — the argument must be a valid GitHub login.
- **No colour in output** — check that you are on a TTY and that neither
  `NO_COLOR` nor `--no-color` is set.
