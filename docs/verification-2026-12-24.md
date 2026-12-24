# Production update verification — 2026-12-24

This records the deployment of main
[`3d70fcf`](https://github.com/risu729/suguri/commit/3d70fcfb1d1ae30f53eabf5ac0a9ddc053e098e3)
to production. It is the first deployment since the
[2026-11-16 record](verification-2026-11-16.md) and the first production run of
the Deploy workflow on
[risu729/wrangler-deploy-action](https://github.com/risu729/wrangler-deploy-action)
v4. The owner approved this deployment on 2026-12-24 at 13:06 UTC (22:06 JST).
It does not authorize other production changes. The
[2026-11-12 record](verification-2026-11-12.md) still lists the open acceptance
gaps.

## What the deployment carried

Between the previous deployment (`1d1c372`) and `3d70fcf`, main has no new
migration: `migrations/` still holds `0001_catalog.sql` and
`0002_reclassification.sql`, both already applied. The Worker source changed in
only three places:

- `src/store.ts` and `src/websub.ts`: two refactors from
  [#136: enable the default unicorn and oxc plugins](https://github.com/risu729/suguri/pull/136).
- `cloudflare.config.ts`: `workersDev: false` removed by
  [#40: drop settings that repeat their defaults](https://github.com/risu729/suguri/pull/40),
  plus comments. In cf 1.3.0 an unset `workers_dev` still resolves to
  `routes.length === 0`, which is false for this Worker, and the deploy
  uses `deploy-triggers: false`, so it does not send the setting at all.

The rest are toolchain and dependency updates, including
[#43](https://github.com/risu729/suguri/pull/43) (cf 1.2.0,
`@cloudflare/vite-plugin` 2.2.0, wrangler-deploy-action v4.2.0) and
[#208](https://github.com/risu729/suguri/pull/208) (cf 1.3.0,
`@cloudflare/vite-plugin` 2.2.3).

## Before

Read from the Cloudflare API at about 13:07 UTC (22:07 JST):

- Worker version `68e9556d-1a5c-4c94-a152-fc191d115acb` at 100% traffic, the
  version from the 2026-11-16 deployment.
- workers.dev and Preview URLs disabled, Cron `*/5 * * * *`, custom domain
  `suguri.takuk.me` on the production environment.
- `settings.enabled = 1`, `last_run_at` 13:05:59 UTC, stored run error
  `youtube_http_404`.

## Deployment

| Change | Validation | Deployment |
| --- | --- | --- |
| main [`3d70fcf`](https://github.com/risu729/suguri/commit/3d70fcfb1d1ae30f53eabf5ac0a9ddc053e098e3) | Repository checks, CodeQL and the action's dry run inside the Deploy run | [51591479540](https://github.com/risu729/suguri/actions/runs/51591479540) |

The run was dispatched at 13:08 UTC (22:08 JST) and finished successfully at
13:09 UTC. The action uploaded Worker version
`a797875d-293d-4e86-a825-5b2fb045b10d` (version 18) and created a deployment at
13:09:52 UTC that puts it at 100% traffic. Triggers were not redeployed.

Read back from the Cloudflare API afterwards:

- The deployments API lists `a797875d-293d-4e86-a825-5b2fb045b10d` at 100%.
- The version keeps the `DB` D1 binding to `suguri-catalog`, the seven secrets
  from [activation](activation.md#cloudflare-setup), and compatibility date
  2026-11-11.
- workers.dev and Preview URLs are still disabled, the Cron trigger is still
  `*/5 * * * *`, and Worker observability is still off.

## Observed after deployment

By 13:16 UTC (22:16 JST), on the new version:

- A scheduled run completed at 13:16:12 UTC and advanced
  `settings.last_run_at`. The stored run error stayed `youtube_http_404`, the
  known unavailable uploads playlists recorded on 2026-11-16.
- The audit ledger recorded six `websub_received` entries, so signed WebSub
  notifications were accepted and parsed by the new `parseFeed`.
- Seventeen candidates were updated (16 `deferred`, 1 `pending`). No playlist
  operation was started.

## Still unverified

- A readback from the authenticated application through Cloudflare Access. The
  evidence above comes from the Cloudflare API and the database.
- The gaps listed in the [2026-11-12 record](verification-2026-11-12.md) and
  [roadmap](roadmap.md) phase 2.
