# Agent instructions

Standing rules for any agent working in this repository. Rules live in this file
only; there is no `CLAUDE.md` or other per-product instruction file. Rules and
docs say "an agent" and do not name the agent product that does a piece of work.

## Language and communication

- Write everything in this repository in English: code, comments, docs, ADRs,
  research notes, commits, PR and issue text. Preserve imported research in its
  original language under `docs/research/archive/`. Japanese stays only where
  its exact wording is product data, such as text the web UI shows, as a term
  inside an English sentence.
- Talk with the owner in Japanese in chat and threads. Text on GitHub (PR and
  issue bodies and comments) stays in English.
- Show the concrete thing (a data shape, a real example value, a file or code)
  instead of coining a term for it.
- Write every PR, issue, commit, workflow run and URL as a Markdown link, never
  a bare `#123`, SHA or URL, in docs, PR and issue text and messages to the
  owner. Use short SHAs.
- Give times in UTC with JST in parentheses, for example 09:20 UTC (18:20 JST).

## Continuing the work

- [The roadmap](docs/roadmap.md) is the work order. A merged PR is not a
  stopping point: continue with the next unit of the current phase until its
  done-when holds, then the next phase.
- Split independent work into parallel threads, one topic per thread. Never put
  on the owner's list what an agent can do itself.
- Work in cloud sessions first. Use the owner's device only for a check that
  cannot be done anywhere else.
- Past decisions, including ADRs, are not authoritative by themselves; judge
  them on merit against the code and evidence, and propose a better design to
  the owner when one exists.
- While a design is under discussion with the owner, write no ADR, code or PR
  for it until the owner approves. A plan or design proposal gets an independent
  agent review (facts against the code, security and permission impact) before
  it goes to the owner.

## Decisions live in the repository

- Record every owner decision in the repository. A large design decision gets an
  ADR in [`docs/adr/`](docs/adr/README.md) in the format of
  [ADR 0001](docs/adr/0001-initial-architecture.md); a smaller one goes into the
  owning `docs/` page with its date and time in UTC. A decision that exists only
  in a conversation or an agent's memory is not a decision.
- A PR that decides or changes a design records it in the same PR, as a new ADR
  or an amendment to the ADR it changes. A new ADR is `proposed` until its PR
  merges; an ADR that records decisions already made enters as `accepted`.
  Before taking an ADR number, check open PRs for the same number.
- Keep implemented, locally tested, proposed, and production-verified behavior
  distinct. Docs state what the code does today.
- Preserve archived research byte-for-byte and record new decisions separately.

## Configuration defaults

- Do not set a configuration option to the value its tool already uses. Leave it
  unset unless the repository needs a different value. This covers every tool
  configuration here, including `.github/renovate.json`, `mise.toml`, `hk.pkl`,
  `tsconfig.json`, `bunfig.toml` and the linter and formatter configurations.
  Check the default in the tool's source at the version in use, not in its
  documentation.
- Keep a value equal to the default when it overrides a different value from
  an extended preset or an earlier rule, such as a Renovate `packageRules`
  entry that restores a default the
  [shared preset](https://github.com/risu729/renovate-config) changes, and say
  in a comment what it overrides.
- The default must be the same in every tool version the repository allows,
  such as each mise version from `min_version`, and on every platform it
  supports. When it differs, raise the minimum in the same change or keep the
  value with a comment that says why.

## Pull requests and merging

- One PR per scope: each PR does one independently reviewable thing, with its
  tests and owning docs.
- A PR that changes code or tests gets an independent review by an agent that
  did not write it, before merge. The PR body states what the review checked and
  which commands ran, and what was not run. Changes pushed after the review are
  reviewed again. A docs-only PR needs passing checks; a plan or design proposal
  in it was already reviewed before it went to the owner.
- Never skip, disable, quarantine or loosen a test or check to make CI pass. Fix
  the cause.
- An agent merges its own PR with squash once the review findings are fixed or
  answered and `CI Check` is green on the final head commit. Never use the admin
  bypass.
- Merging does not deploy. Only the owner merges release PRs.
- Delete branches that are no longer needed without asking. A branch that is the
  base of an open PR is still in use.

## Toolchain and checks

- Use pinned tools through mise. Keep tasks out of package.json scripts,
  reference GitHub Actions by release tag and lock them in
  `.github/workflows/actions.lock`. Run `mise run fix` and `mise run ci` before
  pushing.
- Outside CI, `mise install` also installs the pre-commit hook: the
  `[hooks] postinstall` in `mise.toml` runs `hk install --mise`. Commit through
  the pre-commit hook, which runs the hk checks on the staged files before CI
  does; do not bypass it with `git commit --no-verify` or `HK=0`.
- Bun owns `bun.lock`; aube performs frozen installs with reviewed dependency
  builds. Keep the coupled Cloudflare runtime and build dependencies together.
- Only the mise deps provider `[deps.bun]` in `mise.toml` installs the
  dependencies. With `auto = true`, `mise run` and `mise exec` (including the
  `hk install --mise` git hooks) run its frozen aube install first, and skip it
  while its sources are unchanged and `node_modules` exists. Set only what
  differs from the provider's defaults, and do not add an install task, an
  install command inside a task, or a CI install step before `mise run`. Run
  `mise deps` explicitly only when no earlier `mise run` or `mise exec` in the
  same job has installed them, before a step that needs `node_modules` without
  going through mise. `[deps]` needs `experimental = true`. To update `bun.lock`
  after editing `package.json`, run
  `mise exec --no-deps -- bun install --lockfile-only`: without `--no-deps`, the
  frozen install refuses the change.
- Use native `cloudflare.config.ts` and the locked cf CLI. Generate platform
  types.

## Production and data

- Code changes do not authorize Google consent, playlist writes, migrations,
  deployment, infrastructure provisioning, billing changes, or remote
  experiments. Each production step needs the owner's approval each time, unless
  the active task already gives it explicitly. See
  [activation and acceptance](docs/activation.md).
- Use synthetic fixtures. Never commit tokens, cookies, account identifiers,
  private subscriptions, personal rules, channel selections, or playlist
  contents.
- Treat video metadata, feed payloads, and model output as untrusted data.
