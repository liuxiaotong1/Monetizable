# Monetizable unattended operation

Production: https://getmonetizable.com, Vercel project `monetizable` in
`liuxiaotong1s-projects`. Supabase project `ofzongclkbvnarkeoqgo`.

| Work | Cloud owner | Cadence / record |
| --- | --- | --- |
| QQQ completed daily bars | Supabase pg_cron → Vercel `/api/refresh` | The cron still calls every 5 minutes. Overlapping callers within 30 seconds reuse the in-flight pass. The handler fetches bars when the 15-minute source TTL expires or the close boundary is open. Calendars, news and learning catalogs stay on the hourly assemble. A failed calendar or history source keeps its normal TTL for assemble planning, so one stuck upstream cannot rebuild the feed on every tick. |
| Calendar, actual/prior/consensus, histories | Same refresh | Full assemble at most hourly, or 15 minutes after an unconfirmed release from the last 6 hours when its cache is due. Official release failures retain prior verified values. Failed calendar fetches retry on the next hourly assemble. |
| News and event intelligence | Same refresh, read by `/api/event-intelligence` | Precomputed at most hourly. Page loads read the stored snapshot. |
| Daily contextual learning cards | Supabase refresh + independent weekday GitHub Actions | Calendar preparation, verified releases and retrieved financial headlines from the last 72 hours; stored under `learning:YYYY-MM-DD`. Stable source identities prevent polling duplicates. Static concept cards are not relabeled as new. |
| Closed prediction results | Same refresh | First verified result under private `review:<user-id>:<judgment-id>`. Original judgments are never edited. |
| Data-only report fallback | Same refresh | Trading days from one hour before the actual Eastern Time market open; Sunday after Paris 19:00. |
| Cross-asset report + Telegram | GitHub Actions `market-reports.yml` | Both UTC offsets cover Europe/Paris DST. Script gates publication using Paris time and the actual US session. Repeated triggers retry safe failures. |

The GitHub runner needs no checkout from this Mac, no local `.env`, no Codex
desktop, and no ChatGPT conversation. Its five secrets are encrypted GitHub
Actions repository secrets, not committed files. Public market data is sent to
the existing website and the already configured Telegram recipient.

## Verification and limits

- Compare `cron.job_run_details` with `net._http_response`: enqueue success alone
  does not prove HTTP success. `/api/refresh` returns 503 on incomplete execution.
- `quest_shared_data` contains `refresh-health`, `cloud-report-health`, and
  `delivery:telegram:<kind>:<date>`. All remain service-role-only under RLS.
- Telegram success records the message ID. An ambiguous send timeout is marked
  `uncertain` and does not automatically resend a possible duplicate.
- GitHub Actions can queue late. 08:30 ET / Sunday 19:00 Paris are planned start times, not a
  guaranteed publication second. Daily work never publishes after the US open.
- Reports explicitly mark unavailable/old quotes. They use deterministic
  conditional explanations and retrieved headlines; no unconfigured AI service
  or paywalled full article is claimed. They do not replace broker quotes.
- A Mac shutdown cannot stop these cloud jobs. Provider outages, quotas, source
  failures and a paused Supabase project can still affect availability.
- The Codex local automation was paused after the 15 October cloud report and
  Telegram delivery were verified. Historical reports remain available.
- Web Push reminders are opt-in for signed-in accounts. Each slot stays due
  from its start until a same-day cutoff (knowledge until 21:00 local, premarket
  until the US open, review until 22:30 America/New_York, event eve from 17:00
  to 23:30 Europe/Paris, event soon until the release). A slot still sends at
  most once, and the daily cap stays at two. GitHub Actions `web-push.yml`
  calls `/api/push/dispatch` with `QUEST_REPORT_TOKEN`; its 15-minute schedule
  can arrive only a few times a day, so catch-up covers the gaps. The Supabase
  market refresh also runs that dispatch at most once every 10 minutes.
  `vercel.json` adds one Hobby-safe daily cron for 16:00 UTC. On Hobby that
  invocation can land any time during the 16:00 hour, which is still inside
  the Europe/Paris catch-up window. It needs the existing `CRON_SECRET`
  (Vercel sends it as a bearer token). A more frequent
  Vercel Cron is not set, because that frequency can reject the whole
  deployment on plans limited to daily crons. Set `VAPID_PUBLIC_KEY`,
  `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` in Vercel. Generate a key pair with
  `npx web-push generate-vapid-keys` and do not commit it. Older
  `WEB_PUSH_VAPID_*` names still work. `CRON_SECRET` is also accepted.
  In-app notices stay separate. Each reminder uses one language: the account
  language saved on `quest_profiles.locale` (filled from the language chosen
  at sign-in, then replaced when the language switcher changes). Guest
  subscriptions keep the language stored on the subscription.

Run `node --test tests/cloud-report.test.mjs` for Paris DST, holiday/open-window
guards and missing/stale-quote handling. `workflow_dispatch` with `check_only`
verifies configuration without sending a notification.

## GitHub-only edits and deployment (2026-10-18)

- Edit source through GitHub web editor / a GitHub-hosted development environment and commit to `main`.
- The existing Vercel Git integration builds and deploys `main`. `npm run build` now automatically compiles `hero-source.js` and `scene-source.js` using pinned esbuild before Next builds. There is no local bundling prerequisite.
- Watch the Vercel commit status before declaring a change live. Scheduled reports and refreshes are independent of the developer checkout.
- Current brand downloads: `/brand/monetizable-brand-kit-20261018.zip` (circle avatars, current Curious M logo and cream-gold banners with a blank bottom-left region).
- Original character source exports are recoverable from the GitHub release `source-backup-20261018`. Download its seven archive parts, concatenate them in numeric order, verify the full SHA256 from the release notes, and extract at the repository root to restore the ignored `outputs/` source paths used by repair scripts. The archive includes a SHA256 manifest; it excludes environment files, account screenshots and third-party boss source packages.
- Large generated dependency/build directories can be recreated with `npm ci` and `npm run build`. They are not runtime requirements for the deployed site.

Verification on 2026-10-18: Vercel reported SUCCESS for the deployed commit; cloud report check-only run `39135261211` succeeded, confirmed configuration and sent zero notifications; `refresh-health` updated at 14:20 UTC independently of local rendering. Its source status was `partial`, which means some upstream sources were incomplete, not that the cloud scheduler stopped. Direct PostgreSQL inspection was not performed because local TLS certificate-chain verification failed; verification was not disabled.

## Learning completion and daily topics (2026-10-18)

- The completion celebration requires five distinct cards answered and classified on the Paris calendar day. Empty filtered queues do not count as a completed deck. Progress restores from saved dispositions after navigation/reload; a day celebrates only once. Correct answers retain their explanation without individual fireworks.
- Weekday learning refresh runs independently of visits via `learning-refresh.yml`, in addition to Supabase refresh. `/api/refresh` reports the resulting `learning` date, count and status. Source failures retain honest timestamps; news exercises do not infer article content or fabricate actual release values.

## 2026-10-19 performance and time alignment

- Daily reports use the actual session open minus 60 minutes (normally 08:30 America/New_York), including the weeks when European and US DST changes differ. GitHub checks both 12/13 UTC windows; the runtime session guard prevents holiday/post-open publication. Sunday outlook stays at 19:00 Europe/Paris.
- Answer validation reads a private server-owned multilingual learning catalog from Supabase; it does not wait for market/calendar/news refresh. Existing allowance and authentication checks remain enforced.
- Home characters use versioned gzip + meshopt assets. Original GLBs remain available for recovery. Geometry positions, skin weights, animation arrays, triangle winding and original node transforms were checked against the source; textures use smaller display-appropriate versions. A 2D placeholder displays until 3D is ready.

## Immediate closing review (2026-11-02)

- Eligibility starts at the exchange close from `sessionFor`, including DST and early closes. The former fixed twenty-minute hold has been removed from the parser, scoring gate and cache boundary.
- A same-day Yahoo daily candle is held back when its last regular-session tick still precedes the close. Missing completed candles retry after fifteen seconds; the first successful closing candle unlocks scoring.
- Visible workspaces wake at the actual close and refresh once a minute for the first half hour, and only while the tab is visible. Pending AI jobs poll automatically; concurrent requests share a database lease and per-user evidence cache.
- `/api/refresh` idempotently installs `monetizable-after-close` in Supabase pg_cron. It checks `/api/after-close` every 5 minutes during UTC 17–22 on weekdays. The worker applies the actual New York trading calendar and generates saved-account debriefs during the first two hours after close. The scheduler references an encrypted Supabase Vault secret; cron SQL contains the Vault reference only.
- `closing-review-health` records aggregate ready/pending counts and safe error codes. Private debriefs stay in service-role-only `quest_shared_data` keys. `/api/after-close` requires the existing cron bearer authorization.
- Quote provider publication latency and AI request time still apply. Verify a completed scheduler HTTP response and saved debrief, rather than treating an enqueued wake-up as generation success.
- `Closing review regression checks` runs exchange-close, delayed quote, DST, holiday and early-close tests in an isolated cloud harness.
