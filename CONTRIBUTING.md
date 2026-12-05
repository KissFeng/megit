# Contributing

## Setup

Node ≥ 24 and pnpm. The server runs TypeScript directly via Node's native type-stripping, so there is no build step in development. That is a development-only requirement: the published package ships compiled JavaScript and declares `engines: node >=22`.

```bash
pnpm install
pnpm dev        # API on :4500 + Vite dev server on :4000 (proxies /api)
```

With nvm, `nvm use` does not persist across shells — `.nvmrc` pins 24.

## Before opening a PR

```bash
pnpm test           # vitest
npx tsc --noEmit    # typecheck
pnpm build          # catches anything the dev server tolerates
```

CI runs all of this on Linux, macOS and Windows, plus `pnpm build:server` and a smoke test of the CLI entrypoint.

`scripts/make-test-repo.sh` regenerates `test-repo/` — a throwaway fixture with interleaved branches, merges, two stashes and a dirty worktree. It is git-ignored, safe to delete, and is what the README screenshots are taken from. `--worktrees` also creates two linked worktrees in `test-repo.worktrees/`, for the worktree panel screenshot. Note that vitest is configured to exclude it: the fixture contains a plausible-looking `test/renderer.test.ts` that would otherwise be collected into the real suite.

## Things worth knowing

**Performance is the top priority.** Concretely: heavy dependencies belong in lazy `React.lazy`/`import()` chunks (xterm.js is the precedent), server-side natives load via dynamic `import()` on first use, and `/api/graph` has to stay fast on 10k-commit repositories. Commits page in 200 at a time; don't raise that without measuring. Measure before claiming — `curl -w '%{time_total}'` on API routes, `pnpm build` chunk sizes, DOM row counts in the browser.

**`lanes.ts` is the graph.** It is a pure, unit-tested layout module: `layout()` does greedy top-down lane assignment, with a reservation mechanism that pins the leftmost lanes for WIP and stash connectors. `GraphView.tsx` should stay a dumb renderer of the `LaneRow`s it produces. When changing graph behaviour, change `lanes.ts` and its tests first.

The same applies to the other pure modules — `search.ts`, `rowNav.ts`, `branchMenu.ts`, `parse.ts`. Logic that can live in one of those, and be tested without a DOM or a git repository, should.

**Don't add a dependency for what a few lines can do.** The runtime dependency list is deliberately three packages. Anything the client bundles belongs in `devDependencies`, since Vite inlines it into `dist/`.

**`~/.config/megit/config.json` is real user state.** If you register a repository while testing, remove it again.

## Branch protection

`main` requires a pull request, a linear history, and green CI on all three platforms before merge. Force-pushes and deletions are refused. Because the release job triggers on `main` moving, that protection is also what stops an accidental publish.

## Releasing

`main` is protected: everything lands through a pull request. Releases follow from that — when a merge to `main` leaves a `package.json` version that has no GitHub release yet, CI builds it, tags the merge commit, and opens a GitHub release from the matching `CHANGELOG.md` section with the `npm pack` tarball attached. There is no tag to push and no manual step.

To cut a release, open a normal PR that bumps the version:

```bash
git switch -c release/0.2.0
npm version 0.2.0 --no-git-tag-version
$EDITOR CHANGELOG.md          # add "## [0.2.0] - YYYY-MM-DD"; the heading must exist
git commit -am "chore: release 0.2.0"
git push -u origin release/0.2.0
gh pr create --fill
```

Merge it and the release happens. A version containing a hyphen (`0.2.0-beta.1`) is released as a prerelease, which `releases/latest` skips.

The job is idempotent: it asks *does a GitHub release exist for this version?* and does nothing if so. Merging docs, re-running the workflow, or reverting and re-merging all no-op rather than failing. It aborts before building if `CHANGELOG.md` has no section for the version.

Each release carries the tarball twice — `megit-app-<version>.tgz` for pinning, and `megit.tgz` so `https://github.com/KissFeng/megit/releases/latest/download/megit.tgz` is a stable install URL for `npm i -g`. This repository does not publish to the npm registry: `megit-app` there belongs to the upstream project. `GITHUB_TOKEN` is the only credential the job uses.

## README

`README.md` and `README.zh-CN.md` mirror each other section for section. Edit both in the same PR; if you can only write one language, say so in the PR and it will be translated before merge.

## Commit messages

Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`). Nothing is enforced by tooling.
