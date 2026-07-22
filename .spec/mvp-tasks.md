# Pamphlet — MVP implementation tasks

## Release protocol for every PR

- [ ] Keep the change independently useful and backward-compatible with deployed production.
- [x] Add or update Drizzle migrations; never alter an applied migration.
- [x] Run Bun test, typecheck, lint, and production build locally.
- [ ] Run the phase-specific local acceptance checks with the development Neon database.
- [ ] Open one PR for the phase only.
- [ ] Migrate Preview and deploy the PR to its Vercel preview URL.
- [ ] Register that exact preview URL in Google OAuth before OAuth testing.
- [ ] For email-event phases, point Pub/Sub to that exact preview webhook URL for integration testing.
- [ ] Complete phase-specific Preview checks, merge after approval, migrate Production, and deploy Production.
- [ ] Complete phase-specific Production smoke tests and restore Pub/Sub to Production after Preview testing.

## Phase 0 — Foundation and application shell

**Outcome:** a private, deployed Pamphlet shell ready to host multiple first-party applications.

- [x] Initialize Next.js App Router with TypeScript and Bun.
- [x] Add scripts for development, test, lint, typecheck, build, Drizzle generation, and migrations.
- [x] Create/link Vercel project and isolated Neon development, preview, and production databases.
- [x] Add Drizzle configuration, base migration, and typed database client.
- [x] Configure secrets: database URL, Auth.js secret, Google OAuth credentials, encryption key, cron secret, and application URL.
- [x] Configure automatic Vercel Git deployment.
- [x] Configure Vercel to run `ci:build` and migrate the target database before each deployment build.
- [x] Add Auth.js Google login using profile/email scopes.
- [x] Add first-class `accounts` and upsert on sign-in; configure Production allowlist with `shawn.p.wallis@gmail.com`.
- [x] Reject non-allowlisted identities and protect authenticated routes.
- [x] Add app layout with Dashboard, Applications, and Settings navigation.
- [x] Add reusable server-side ownership checks requiring `account_id`.
- [x] Add error boundaries, secure headers, CSRF-safe mutations, and redacted server logs.
- [x] Local: test allowed sign-in, denied sign-in, repeat sign-in, and protected routes.
- [x] Preview/Production: register callback URLs and verify sign-in/sign-out.

## Phase 1 — Generic Gmail event platform

**Outcome:** one connected inbox can route plus-addressed messages to first-party applications, produce minimal source records, and safely invoke handlers, without any Deal Me In behavior yet.

- [x] Add `mailbox_connections` with `account_id`, Gmail address, encrypted refresh token, watch history ID/expiry, sync state, and error state.
- [x] Add credential encryption/decryption with a dedicated application encryption key.
- [x] Add separate Gmail read-only OAuth connect/callback flow; allow a mailbox account distinct from the app-login account.
- [x] Build Gmail Settings UI: connect, health, last sync/error, disconnect, and credential deletion.
- [ ] Configure Gmail API, Pub/Sub topic/subscription, Gmail publisher permission, and OIDC-authenticated push delivery.
- [x] Add Pub/Sub webhook validation, payload decode, Gmail History API reading, retry-safe deduplication, and expired-history recovery.
- [x] Add `email_routes` with mailbox connection ID, normalized plus-address tag, application ID, enabled state, and timestamps.
- [x] Build Settings UI to create, rename, enable/disable, and delete routes; require tags to be unique per mailbox.
- [x] Resolve delivery address/tag from Gmail recipient and delivery headers in memory; normalize tag case-insensitively.
- [x] Route a tagged message only to its mapped application; record unrouted messages without dispatching them to every application.
- [x] Add configured forwarding identity support; initialize the initial user’s forwarding identity as `shawn.p.wallis@gmail.com`.
- [x] Detect forwarding provenance from Gmail forwarding headers in memory and reduce it to a derived source label/flag.
- [x] Add `email_sources` containing only mailbox ID, Gmail IDs, RFC `Message-ID`, received time, Gmail search query, selected route ID, and derived forwarding label/flag.
- [x] Enforce no persistence of MIME, HTML, body, subject, excerpt, attachment, or full address payload.
- [x] Define internal `EmailApplication` module contract: stable ID, handler version, enabled/config lookup, in-memory message handler, and derived-result writer.
- [x] Add `email_application_runs` with source ID, application ID, handler version, status, processed time, and redacted error.
- [x] Build generic dispatcher that gives each enabled module one normalized ephemeral message input and an account-scoped context.
- [x] Make dispatch/reprocessing idempotent; live-fetch Gmail source when reprocessing is needed.
- [x] Add Open-in-Gmail convenience link and copyable `rfc822msgid:` fallback.
- [x] Add daily Vercel cron to renew Gmail watches and update mailbox health.
- [ ] Local: connect a distinct test inbox, process `+deals`, `+newsletter`, and untagged test emails, replay them, and verify expected routing plus idempotent source/application-run records.
- [ ] Local: process a test email forwarded from `shawn.p.wallis@gmail.com` and verify only the derived forwarding label is retained.
- [ ] Local: inspect persistence and confirm no email content is retained.
- [ ] Preview: register Gmail callback, point Pub/Sub to Preview, and validate inbox event processing within minutes.
- [ ] Production: connect the real monitored inbox and run a harmless source-indexing test.

## Phase 2 — Deal Me In application: watch configuration and catalog

**Outcome:** the Deal Me In application module catalogues matching offers from generic email events. No Discord delivery yet.

- [ ] Register Deal Me In as an internal `EmailApplication` with stable ID and handler version.
- [ ] Configure the `deals` route for a connected mailbox; verify messages addressed to `<mailbox>+deals@gmail.com` reach Deal Me In only.
- [ ] Add `watch_rules` with `account_id`, name, enabled state, include/exclude arrays, maximum price, currency, and timestamps.
- [ ] Add normalized validation for blank values, empty enabled rules, and invalid/non-positive prices.
- [ ] Build Applications landing page showing Deal Me In as enabled and its processing health.
- [ ] Build Watch List CRUD with include/exclude chips, price/currency controls, enabled state, delete confirmation, and non-persistent text preview.
- [ ] Implement safe in-memory message decode/sanitization for the Deal Me In handler.
- [ ] Extract candidate brands, product labels, prices, currencies, discounts, qualifiers, and links.
- [ ] Match sender/content/link signals against enabled rules; apply exclusions first.
- [ ] Add `deal_offers` with `account_id`, source ID, rule ID, derived brand/product data, price, currency, qualifier/confidence, product URL, and idempotency key.
- [ ] Split multi-offer newsletters into separate offers and retain qualified-price context such as “from”.
- [ ] Ensure parsed content is discarded after derived offer writes complete.
- [ ] Build Deal History with source retrieval and filters for rule, brand, price, date, and future alert status.
- [ ] Local: test single, multi-offer, excluded, coupon-only, malformed, and qualified-price fixtures.
- [ ] Preview: send representative newsletters and verify offer catalog/filter/source behavior.
- [ ] Production: process controlled messages and verify catalog accuracy before notifications.

## Phase 3 — Deal Me In application: Discord notifications

**Outcome:** qualifying Deal Me In offers notify Discord exactly once.

- [ ] Add `discord_destinations` with `account_id`, encrypted webhook URL, enabled state, validation state, and timestamps.
- [ ] Add `alerts` with `account_id`, offer ID, idempotency key, delivery state, attempt count, sent time, and redacted error metadata.
- [ ] Build Discord Settings: save, replace, test, disable, and remove webhook.
- [ ] Validate/encrypt webhook URLs server-side.
- [ ] Create an alert only when a matching offer price is at or below its rule maximum.
- [ ] Build Discord payload with product, brand, price, threshold, time, product URL, and Gmail source retrieval.
- [ ] Add “Forwarded from shawn.p.wallis@gmail.com” to the Discord payload and alert UI when the source has the derived forwarding flag.
- [ ] Retry transient Discord failures once; expose final state in dashboard and Deal History.
- [ ] Verify application reprocessing and Pub/Sub replay cannot duplicate delivery.
- [ ] Local: use mock webhooks for payload, boundary, retry, duplicate, and forwarded-source label tests.
- [ ] Preview: use a test Discord channel and verify qualifying/non-qualifying behavior plus forced transient failure.
- [ ] Production: configure the personal webhook and validate one controlled qualifying alert.

## Phase 4 — Newsletter Management application

**Outcome:** a second application module uses the same email-event platform to safely manage newsletter unsubscribe actions.

- [ ] Register Newsletter Management as an internal `EmailApplication` with independent handler version.
- [ ] Configure the `newsletter` route for a connected mailbox; verify messages addressed to `<mailbox>+newsletter@gmail.com` reach Newsletter Management only.
- [ ] Add `newsletter_sources` with `account_id`, normalized sender/domain, mailbox ID, first/last seen, and status.
- [ ] Derive newsletter sender identity and unsubscribe capability in memory during generic dispatch.
- [ ] Detect `List-Unsubscribe` and `List-Unsubscribe-Post` headers without persisting email body content.
- [ ] Store only encrypted minimal metadata for supported one-click POST actions.
- [ ] Add `unsubscribe_actions` with user/source IDs, action type, request time, outcome, response category, and redacted error data.
- [ ] Add Applications landing entry for Newsletter Management.
- [ ] Build newsletter list with sender, last seen, support state, and action history.
- [ ] Add a per-action confirmation dialog naming the sender and intended action.
- [ ] Execute only `List-Unsubscribe-Post: List-Unsubscribe=One-Click` after confirmation.
- [ ] Surface `mailto:` and ordinary unsubscribe links as manual actions only.
- [ ] Redact unsubscribe tokens in storage, logs, and errors.
- [ ] Local: test supported one-click, `mailto:`, ordinary URL, missing header, success, and failure fixtures.
- [ ] Preview: validate grouping and one-click behavior using controlled sender/mock endpoint.
- [ ] Production: validate real metadata; perform a real unsubscribe only when deliberately selected.

## Platform extension checklist for every future application

- [ ] Give the application a stable internal ID and handler version.
- [ ] Allocate a unique per-mailbox plus-address route before enabling automatic processing for the application.
- [ ] Add its own `account_id`-scoped configuration and derived-record schema; do not alter generic source retention rules.
- [ ] Implement the `EmailApplication` contract using only the ephemeral normalized message input.
- [ ] Make handler writes and side effects idempotent per source and handler version.
- [ ] Add a source-retrieval path that live-fetches Gmail when content is required.
- [ ] Add application navigation, health/empty states, authorization, fixtures, and local/Preview/Production acceptance tests.

## Final MVP verification

- [ ] Every phase was merged as one PR after local, Vercel Preview, and Vercel Production validation.
- [ ] Gmail connection, plus-address routing, forwarding-provenance detection, and event dispatch are generic platform capabilities, not Deal Me In-specific code.
- [ ] Deal Me In and Newsletter Management are independently versioned application modules using the same pipeline.
- [ ] All persisted records are `account_id` owned; no production record contains email body, HTML, subject, excerpt, or attachments.
- [ ] Gmail source retrieval, watch renewal, mailbox errors, application-run failures, Discord failures, and unsubscribe outcomes are visible in the app.
