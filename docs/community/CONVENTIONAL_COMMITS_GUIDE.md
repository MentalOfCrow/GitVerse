# Conventional Commits — a quick guide for GitVerse contributors

New to open source? This cheatsheet is for you. GitVerse uses **Conventional Commits** so
that everybody can read the history at a glance, reviewers know what a pull request does,
and release notes write themselves.

## Why bother?

- **Clear history.** `fix(webui): resolve mobile nav focus trap` tells you more than `fixes`.
- **Easier reviews.** The type and scope say where to look first.
- **Predictable releases.** `feat:` entries become release-note bullets; `fix:` entries become patches.

## The format

```text
<type>(<scope>): <short description>
```

Examples from GitVerse itself:

```text
docs(guides): add Starstruck achievement playbook
fix(webui): resolve mobile nav focus trap
feat(catalog): add new GitHub badge metadata
test(counters): add edge case for forked repos
```

The scope is optional, and the description stays lowercase with no trailing period. Keep it
short enough to read in a one-line log.

## Quick reference

| Type | Use when… | Example |
| --- | --- | --- |
| `docs` | Only documentation changes | `docs(readme): clarify badge icons` |
| `feat` | A new user-facing feature | `feat(catalog): add new GitHub badge metadata` |
| `fix` | A bug is corrected | `fix(cli): handle missing token config` |
| `style` | Formatting only, no behaviour change | `style(webui): wrap long guide lines` |
| `refactor` | Restructuring without behaviour change | `refactor(counters): extract badge tally helper` |
| `test` | Adding or fixing tests | `test(counters): add edge case for forked repos` |
| `chore` | Tooling, dependencies, housekeeping | `chore(deps): bump actions/checkout` |
| `ci` | CI workflow changes | `ci: run docs checks on pull requests` |

For a breaking change, add `!` before the colon, for example
`feat(api)!: drop legacy badge endpoint`, and describe the migration in the commit body.

## I made a typo. How do I fix it?

If you have **not pushed yet**, amend the last commit:

```bash
git commit --amend -m "docs(guides): add Starstruck achievement playbook"
```

If you already pushed, make a follow-up commit with a clear corrective message rather than
rewriting shared history. Maintainers will squash related commits when merging, so small
honest commits are perfectly fine.

## A few friendly tips

- One logical change per pull request makes review quick and painless.
- If you are unsure which type to pick, choose the one a reviewer would search for.
- Link the issue you are fixing in the pull request description with `Fixes #123`.

See [CONTRIBUTING.md](../../CONTRIBUTING.md) and
[GIT_WORKFLOW.md](../GIT_WORKFLOW.md) for the full contributor guide.
