# Packwell development workflow

For implementation requests, carry the change through testing, preview when applicable, and a reviewable pull request without waiting for reminders. Respect explicit scope such as local-only work. Questions, critiques, and design briefs do not trigger implementation or a PR.

## Start clean

- Read PRODUCT.md and DESIGN.md before changing product behavior or UI. Inspect the relevant code and tests in cloud/.
- Check Git status and existing worktrees. For new work, fetch the latest origin/main and create a dedicated branch in a separate worktree. For revisions, continue on the existing PR branch.
- Preserve other sessions' work. Never reset, stash, or stage unrelated edits. If local Git operations are blocked, use an isolated checkout or remote branch based on verified main.

## Implement and verify

- Keep the diff focused. Add regression coverage for changed behavior. Keep private trip data, credentials, generated previews, and temporary files out of commits.
- For code changes, use Node 22 in cloud/. Run `npm ci` in a fresh checkout, then `npm test` and any relevant targeted checks. Fix regressions and rerun after changes.
- For UI changes, run `npm run dev` from cloud/ with sample data. Use an available port via `PORT` if 5197 is busy. Verify the actual preview URL with `/?outfits` and use `/?empty` for empty states. Keep the preview available for review when possible.
- Exercise the changed flows on an iPhone 17 Pro viewport and desktop. Check navigation, persistence after reload, keyboard access, and relevant empty or error states. Capture before and after screenshots for visual changes when possible.
- For documentation-only changes, verify referenced commands and paths against the repository and review the rendered text. Skip local app tests and previews unless the change affects runtime behavior.

## Deliver

- Review the complete diff against the base, check whitespace, and stage only intended files. Commit, push, and open or update a PR against main. Summarize behavior, verification, and limitations. Include UI screenshots when available.
- Check CI on the latest commit. Follow runs through completion when possible, fix failures caused by the change, and recheck. Distinguish passing, pending, blocked, and skipped checks.
- Share the PR link, working preview URL when applicable, test results, and any unverified behavior. If a step is blocked, try a safe alternative and complete independent steps. Report the specific blocker.
- Never merge or deploy without explicit user approval. Merging to main triggers production deployment.
