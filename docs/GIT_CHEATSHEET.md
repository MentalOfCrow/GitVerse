# Git & GitHub Workflow Cheatsheet

A short reference for your first contribution to GitVerse (and most other GitHub
repositories). Every command below works in a POSIX shell, in Git Bash, and in
Windows PowerShell.

## 1. Forking and local setup

A fork is your own copy of the repository on GitHub. Work in the fork and open a
pull request back to the original repository.

```bash
git clone https://github.com/<YOUR-USERNAME>/GitVerse.git
cd GitVerse
git remote add upstream https://github.com/TheVicky1/GitVerse.git
```

`origin` points at your fork; `upstream` points at the project you forked from.

## 2. Branching and making changes

Always make changes on a dedicated branch. That keeps `main` clean and lets you
work on more than one issue at a time.

```bash
git checkout -b docs/my-fix
# edit or add files
git status
git add <file>
git commit -m "docs: add glossary entry"
```

Use [Conventional Commits](https://www.conventionalcommits.org/) for the message:
a short type (`docs:`, `fix:`, `test:`, `feat:`), a colon, and a plain description.
`git status` before staging shows exactly what you are about to commit.

## 3. Keeping your fork synchronized

Bring your local `main` up to date before starting a new branch, or rebase your
work branch when the project moved while you were working.

```bash
git fetch upstream
git pull --rebase upstream main
```

If you rebased a branch you already pushed, use `git push --force-with-lease`
on that branch only (never on `main`).

## 4. Pushing and opening a pull request

```bash
git push -u origin docs/my-fix
```

Then open the URL printed by Git (or visit your fork on GitHub) and click
**Compare & pull request**. In the description, link the issue with `Fixes #12`
or `Refs #12`, describe what changed, and list the checks you ran. Keep one
pull request per issue so review stays focused.

## 5. Common Git mistakes and fixes

| Situation | Command | What it does |
| :--- | :--- | :--- |
| Discard unstaged local changes | `git restore <file>` | Resets a working-tree file to the last commit. |
| Fix the last commit message | `git commit --amend` | Rewrites the most recent commit (do not amend a commit already pushed to a shared branch without coordinating). |
| See where you are | `git status` | Shows the current branch, staged files, and untracked files. |
| Undo a staged file | `git restore --staged <file>` | Unstages a file but keeps your edits. |
| List your branches | `git branch` | Shows local branches and marks the current one. |

### Cross-platform notes

- Paths use `/` in Git Bash and PowerShell alike; Windows accepts both `/` and `\`.
- The commands above are identical in PowerShell. If your shell does not expand
  `<YOUR-USERNAME>`, replace the placeholder with your actual GitHub login.
- Use `git diff --check` before committing to catch trailing whitespace and
  conflict markers.

## Quick reference

```bash
git status                       # what changed?
git fetch upstream               # check for upstream updates
git checkout -b docs/my-fix      # start a focused branch
git add <file>                   # stage the change
git commit -m "docs: my fix"     # commit with a conventional message
git push -u origin docs/my-fix   # publish the branch
git diff --check                 # whitespace sanity check
```
