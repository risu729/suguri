# Setup decisions

## Reference snapshots

Inspected on 2026-11-11:

- Fumi: `f3963f9dec53b7a205b5094fecc9b6eefa7d59e2`.
- Pateat: `8f8a52fb424962e7ae7e0cccf0764d99fbc67991`.
- Kogane: `b115ad333a383d5a746c0775f3f6c1791218a1fd`.

Reuse shared mise/hk lint conventions and Renovate configuration. Use Fumi's
single-Worker native cf/Vite layout and current coupled Workers test packages.
Use Pateat's aube frozen-install security settings with Bun as lockfile writer.
Keep exact versions of the cf CLI and Vite plugin and update the build/runtime
group together. A monorepo is unnecessary for this scaffold.

Both started as beta dependencies. On 2026-12-21 at 00:20 UTC the Renovate
rules that followed the Vite plugin's `beta` dist-tag were removed: stable
`@cloudflare/vite-plugin` 2.x is released, and cf 1.x refuses to build with the
2.0.0 beta (it requires `^2.0.0`).

The shared deploy action `risu729/wrangler-deploy-action` reads the same Build
Output: v3 reads only `.cloudflare/output/v0` and v4 only `v1`, which cf 1.x
writes. Since 2026-12-21 at 00:40 UTC the action is in the same Renovate group,
so a cf change and the action that reads its output land in one PR. The group
also keeps major updates with the others (`separateMajorMinor: false`): the
action's v4 is a major update while cf 1.2.0 is not, and Renovate otherwise
splits them into separate PRs.

The compatibility date is literal in `cloudflare.config.ts` so the shared
Renovate manager can discover it. Local types are generated, not hand-written.
The original scaffold enabled logs and sampled traces. The application disables
automatic request observability because OAuth codes and WebSub capabilities are
carried in URLs. Redacted operation records are stored in the application
ledger; edge, proxy, and Access log retention must be reviewed before
activation.

No mail, finance, extension, domain, credential, or resource configuration from
the reference repositories was copied. No deployment workflow is installed.

## Repository policy

Public repository; issues enabled; wiki and project boards disabled. Squash-only
merges, automatic deletion of merged branches, branch update support, and web
commit signoff follow the reference repositories. Workflow permissions default
to read-only and workflows cannot approve pull requests.

The default-branch ruleset requires a pull request, signed commits, linear
history, and `CI Check`; blocks force pushes and deletion; and allows repository
administrators to bypass only through pull requests. Code scanning blocks new
CodeQL alerts at all severity levels. Required approval count is
zero, matching the personal repositories; independent agent review is required
by AGENTS.md. Auto-merge availability is a setting, not authorization to merge.

The owner requested public visibility on 2026-11-11. GitHub Free supports
ruleset enforcement for public repositories; the earlier private repository's
`active` ruleset setting alone was not proof of enforcement. See
[GitHub's ruleset availability](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets).

CodeQL scans JavaScript/TypeScript and GitHub Actions on pull requests, main
pushes, and a weekly schedule, using extended security queries. Secret scanning
and push protection are enabled. betterleaks secret scanning and action-security
linting also run locally and in CI. Dependency graph, Dependabot alerts, and
automatic security updates are enabled. Actions require full-SHA pinning at
repository level, which `.github/workflows/actions.lock` satisfies; arbitre and
gh-actions-lock check the lockfile in lint. No paid security product was
enabled.

The optional `Audit mise tools` job runs on PRs that change mise TOML
files, `mise.lock` or the audit workflow, on every push to `main`, daily
and on manual dispatch. It checks supported project tools against
OSV. Review warnings and code scanning alerts when adding or updating
tools. Findings do not block merging. An incomplete audit fails the job.

Renovate appears in the repository's installed GitHub Apps. Its shared preset
and coupled dependency groups are configured. A future update PR is still a
separate operational event; configuration and installation alone do not prove
its creation.

## Local verification

On 2026-11-11, `mise run fix` and `mise run ci` passed in WSL Ubuntu 26.04 with
mise 2026.11.5. The CI task checked all linters, generated types and TypeScript,
four local Workers tests, the production build, built-bundle smoke checks, and
the cf prebuilt upload dry run. The research archive hash remained unchanged.
Independent agent review found no actionable source/runtime issues and
identified missing dependency-graph locks for npm-installed lint tools. mise now
installs those tools with its embedded aube, its default (`npm.package_manager`
is `auto`, which resolves to aube), and their generated tool graphs are
committed under `.mise/locks/`.

Tool versions are locked for Linux (x64 and arm64, glibc and musl), Apple
silicon macOS and Windows (owner decision, 2026-12-18). Windows runtime
execution has not been tested; the verified local execution environment is
WSL/Linux.
