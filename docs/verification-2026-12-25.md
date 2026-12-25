# Production update verification — 2026-12-25

This records the deployment of main
[`bf8daf3`](https://github.com/risu729/suguri/commit/bf8daf35e75e1d7f2078dc98ef2a89d383853b84)
to production. It follows the [2026-12-24 record](verification-2026-12-24.md),
which deployed
[`3d70fcf`](https://github.com/risu729/suguri/commit/3d70fcfb1d1ae30f53eabf5ac0a9ddc053e098e3).
The owner approved deploying the cf 1.4.0 update and the CI and tooling updates
on main on 2026-12-25 at 05:14 UTC (14:14 JST). It does not authorize other
production changes. The [2026-11-12 record](verification-2026-11-12.md) still
lists the open acceptance gaps.

## What the deployment carried

Between `3d70fcf` and `bf8daf3`, nothing changed under `src/` or
`migrations/`, and `cloudflare.config.ts` is unchanged. The only change to the
Worker's build is
[#217: cf 1.4.0](https://github.com/risu729/suguri/pull/217) in `package.json`
and `bun.lock`. The rest touch only checks, CI and docs:

- [#214](https://github.com/risu729/suguri/pull/214): the 2026-12-24 record.
- [#215](https://github.com/risu729/suguri/pull/215) and
  [#220](https://github.com/risu729/suguri/pull/220): tombi 1.12.3 and 1.12.4.
- [#216](https://github.com/risu729/suguri/pull/216): mise 2026.12.16 in CI and
  Deploy.
- [#218](https://github.com/risu729/suguri/pull/218) and
  [#222](https://github.com/risu729/suguri/pull/222): the shared hk presets
  under their new name repo-checks, loaded as a Pkl package.
- [#219](https://github.com/risu729/suguri/pull/219): rumdl 0.4.4.
- [#221](https://github.com/risu729/suguri/pull/221): jdx/mise-action v5.7.0.

## Before

Read from the Cloudflare API at about 05:15 UTC (14:15 JST):

- Worker version `a797875d-293d-4e86-a825-5b2fb045b10d` at 100% traffic, the
  version from the 2026-12-24 deployment.
- workers.dev and Preview URLs disabled, Cron `*/5 * * * *`.
- `settings.enabled = 1`, `last_run_at` 05:11:11 UTC, stored run error
  `youtube_http_404`.

## Deployment

| Change | Validation | Deployment |
| --- | --- | --- |
| main [`bf8daf3`](https://github.com/risu729/suguri/commit/bf8daf35e75e1d7f2078dc98ef2a89d383853b84) | Repository checks, CodeQL and the action's dry run inside the Deploy run | [51730445463](https://github.com/risu729/suguri/actions/runs/51730445463) |

The run was dispatched at 05:15 UTC (14:15 JST) and finished successfully at
05:18 UTC (14:18 JST). The action uploaded Worker version
`c98bf038-aaa0-41b9-bd97-f2e2c7a4a29d` (version 19) and created a deployment at
05:18:35 UTC that puts it at 100% traffic. Triggers were not redeployed.

Read back from the Cloudflare API afterwards:

- The deployments API lists `c98bf038-aaa0-41b9-bd97-f2e2c7a4a29d` at 100%.
- The version keeps the `DB` D1 binding to `suguri-catalog`, the seven secrets
  from [activation](activation.md#cloudflare-setup), and compatibility date
  2026-11-11.
- workers.dev and Preview URLs are still disabled, the Cron trigger is still
  `*/5 * * * *`, and Worker observability is still off.

## Observed after deployment

By 05:26 UTC (14:26 JST), on the new version:

- A scheduled run completed at 05:25:47 UTC and advanced
  `settings.last_run_at`. The stored run error stayed `youtube_http_404`, the
  known unavailable uploads playlists recorded on 2026-11-16.
- The audit ledger recorded five `websub_received` entries, so signed WebSub
  notifications were accepted and parsed.
- Sixteen candidates were updated (14 `deferred`, 2 `review`). No playlist
  operation was started.

## Still unverified

- A readback from the authenticated application through Cloudflare Access. The
  evidence above comes from the Cloudflare API and the database.
- The gaps listed in the [2026-11-12 record](verification-2026-11-12.md) and
  [roadmap](roadmap.md) phase 2.

## Second deployment: main `85c8c47`

The owner approved deploying main at the
[merge commit of #226](https://github.com/risu729/suguri/commit/41daa828e2059b57b6a2ccd67ca281b8c6a7cc3b)
on 2026-12-25 at 07:05 UTC (16:05 JST). It does not authorize other production
changes.

### What it carried

Between `bf8daf3` and `85c8c47`:

- [#226](https://github.com/risu729/suguri/pull/226): `cloudflare.config.ts`
  no longer declares `domains`, because the `suguri.takuk.me` hostname is
  managed in the infra repository, and sets `workersDev: false`.
- [#224](https://github.com/risu729/suguri/pull/224): every deploy sets the
  Worker secrets from the GitHub `production` environment. This was its first
  production run.
- [#225](https://github.com/risu729/suguri/pull/225): vite 8.4.6.
- [#227](https://github.com/risu729/suguri/pull/227): repo-checks update, which
  merged after the approval. It changes only `.github/workflows/actions.lock`,
  `.github/workflows/mise-audit.yml` and `hk.pkl`, not the Worker build.
- [#223](https://github.com/risu729/suguri/pull/223): the record above.

Nothing changed under `src/` or `migrations/`.

### Before

Read from the Cloudflare API at about 07:00 UTC (16:00 JST):

- Worker version `c98bf038-aaa0-41b9-bd97-f2e2c7a4a29d` at 100% traffic.
- Custom Domain `suguri.takuk.me` on the `production` environment, ID
  `f06ac7706812155a42a232717ef26be1fadee473`.
- workers.dev and Preview URLs disabled.

### Deployment

| Change | Validation | Deployment |
| --- | --- | --- |
| main [`85c8c47`](https://github.com/risu729/suguri/commit/85c8c4739ef6ad77fb5d0fdf645a09859e9c54b2) | Repository checks, CodeQL and the action's dry run inside the Deploy run | [51744475815](https://github.com/risu729/suguri/actions/runs/51744475815) |

The run was dispatched at 07:05 UTC (16:05 JST) and finished successfully at
07:07 UTC. The action uploaded Worker version
`93eb3ff9-6718-4694-824d-4e05feeb4cac` (version 20) and created a deployment at
07:07:33 UTC that puts it at 100% traffic. Triggers were not redeployed.

Read back from the Cloudflare API afterwards:

- The deployments API lists `93eb3ff9-6718-4694-824d-4e05feeb4cac` at 100%.
- The version keeps the `DB` D1 binding and the seven secrets.
- The Custom Domain `suguri.takuk.me` is still attached to `suguri` on
  `production` with the same ID.
- workers.dev and Preview URLs are still disabled, and the Cron trigger is
  still `*/5 * * * *`.

### Observed after deployment

- Zone analytics show 15 requests to `suguri.takuk.me` at 07:10 UTC, all with
  edge status 200 (WebSub callbacks).
- A scheduled run advanced `settings.last_run_at` to 07:10:43 UTC.

This session could not open `suguri.takuk.me` directly, so the hostname
evidence comes from zone analytics rather than a direct request.
