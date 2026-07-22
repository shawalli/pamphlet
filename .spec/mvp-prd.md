# Pamphlet — MVP Product Requirements Document

## Product summary

Pamphlet is a private, email-event web platform. It connects to user-authorized Gmail inboxes, receives new email events, processes their content in memory, and routes each message through built-in application modules. Gmail plus-addresses provide a simple routing layer: for example, mail sent to `name+deals@gmail.com` is routed to Deal Me In and mail sent to `name+newsletter@gmail.com` is routed to Newsletter Management.

**Deal Me In** is the first application module. It watches for configured brands and products, catalogs matching offers, and sends price-threshold alerts to Discord. Future applications may use the same Gmail event pipeline for different purposes without rebuilding mailbox connection, delivery, privacy, or source-retrieval infrastructure.

The app runs on Next.js and Bun, deploys on Vercel, and uses Neon Postgres. It is initially private to `shawn.p.wallis@gmail.com`; future family accounts receive isolated private data.

## Goals

- Provide one reusable Gmail event pipeline for multiple built-in applications.
- Let the user route one Gmail inbox to applications by configuring plus-address tags.
- Let the first application configure precise deal watches and send qualifying Discord alerts.
- Process new Gmail messages within a few minutes under normal Gmail and Pub/Sub delivery.
- Keep email retention minimal: do not store raw MIME, email body, HTML, subject, or attachments.
- Let each application persist only the derived data it needs and link it to a retrievable Gmail source.
- Offer safe, confirmed support for standards-based one-click newsletter unsubscribe actions.
- Stay practical for personal use on Vercel Hobby, Neon free usage, Gmail API, and Google Cloud Pub/Sub.

## Non-goals for the MVP

- User-installable runtime plugins or third-party application code.
- Fetching merchant pages for live-price verification.
- AI/LLM email classification.
- Shared household workspaces or cross-user data sharing.
- A Discord bot, Discord OAuth, or multi-channel routing.
- Automatic bulk unsubscribe or following arbitrary unsubscribe URLs.
- Retaining full email content for in-app viewing.

## Users and ownership

### Initial access

- The sole authorized Pamphlet login is `shawn.p.wallis@gmail.com`.
- Google authentication authorizes access to Pamphlet only; it does not imply Gmail mailbox access.
- The allowed app-login email is deployment configuration, not a source-code constant.

### Future-account model

- Each account owns a private, isolated record set.
- Account-owned tables use `account_id`; there is no tenant table or `tenant_id` in the MVP.
- An account is a first-class record, separate from its Google authentication identity and future Gmail mailbox connections.
- Future family accounts receive their own Gmail connections, application settings, derived records, and notifications.

## Platform requirements

### Authentication and authorization

- Use Auth.js with Google OAuth for app sign-in.
- Reject authenticated Google identities that are not explicitly allowed.
- Protect all application pages and account-owned operations.
- Authorize every read and mutation against the current `account_id`.

### Gmail inbox and source infrastructure

- A signed-in account can connect one or more Gmail inboxes from Settings.
- Gmail connection is a separate OAuth flow using Gmail read-only scope and may authorize an account different from the Pamphlet login.
- Encrypt Gmail refresh tokens at rest.
- Use Gmail `watch` → Google Cloud Pub/Sub → authenticated Vercel webhook for new-message events.
- Use Gmail History API to fetch added messages, deduplicate retried events, and perform bounded recovery when history expires.
- Renew Gmail watches through a Vercel daily cron job and show connection health, expiry, and failures.

### Minimal source retention

- Process email content in memory only and discard it after application handlers complete.
- Persist a generic source locator containing mailbox connection ID, Gmail message/thread IDs, RFC `Message-ID` when present, received timestamp, and generated Gmail search query such as `rfc822msgid:<message-id>`.
- Do not persist raw MIME, HTML, plain-text body, subject, excerpt, attachment, or complete sender/recipient payload.
- Provide an **Open in Gmail** convenience link and a copyable Gmail search query fallback.
- Allow a future application to re-fetch a source live from Gmail after authorization instead of relying on archived email content.
- Derive and retain only the selected application route and forwarding provenance needed by applications; discard complete delivery and forwarding headers after processing.

### Address-tag routing and forwarding provenance

- A connected Gmail inbox can have named routes that map a plus-address tag to one application module. Example: `name+deals@gmail.com` maps tag `deals` to Deal Me In.
- Routing examines recipient/delivery headers in memory, including Gmail delivery aliases, and normalizes the tag case-insensitively.
- A source with a configured tag is dispatched only to its mapped application. A source without a matching tag is held as unrouted; it is not implicitly sent to every application.
- The user can create, rename, enable, disable, and delete routes in Settings. Tags are unique per connected mailbox.
- During in-memory processing, detect whether a source was forwarded from a configured forwarding identity. For the initial user, `shawn.p.wallis@gmail.com` is the configured identity.
- Persist only a derived `forwarded_from` label/flag on the source, never the full forwarding headers. Application notifications can render this as “Forwarded from shawn.p.wallis@gmail.com.”

### Application-module boundary

- Application modules are first-party code packages within the Next.js app, not runtime plugins.
- The core pipeline gives each enabled module a normalized, ephemeral email input and a scoped processing context.
- Each module declares a stable application ID, handler version, enablement/configuration behavior, and its derived data model.
- The core records module processing outcomes—source, application ID, handler version, processed time, status, and redacted error—without storing source content.
- A module may create only account-owned derived records and source links. It may not persist raw email content.
- A module can be reprocessed from a source only by live Gmail retrieval; reprocessing must be idempotent.
- The navigation exposes an **Applications** area with Deal Me In as the first enabled application and space for future modules.

## Deal Me In application requirements

### Watch rules

Each rule has a name, enabled state, included brands/keywords, excluded brands/keywords, maximum price, and currency. Rules are case-insensitive; exclusions override inclusions; empty enabled rules and non-positive prices are invalid.

### Processing and catalog

- Safely parse message content in memory for brands, product names, prices, currencies, discounts, qualifiers, and product links.
- Match sender/content/link information against enabled watch rules.
- Create a separate offer for each matching product-price candidate in a multi-offer email.
- Treat qualified values such as “from $50” as candidates and preserve price qualifier/confidence.
- Persist only derived offer data and its source locator.
- Deduplicate offers by source, rule, normalized product, and price.

### Discord notifications

- Support one encrypted Discord incoming-webhook destination per account.
- Alert when a matched offer price is less than or equal to the rule’s maximum price.
- Include product/title, brand, observed price, threshold, received time, product URL where available, and Gmail source retrieval in the payload.
- Persist idempotent alert state, attempts, sent time, and redacted failure information.
- Retry transient Discord failures once.

### Deal Me In UI

- **Applications:** launch Deal Me In and show its connection/processing health.
- **Watch List:** create, edit, enable, disable, delete, and locally preview rules without persisting pasted preview text.
- **Deal History:** filter offers by rule, brand, price, date, and alert status; expose source retrieval.
- **Settings:** configure/test/remove Discord webhook and manage Gmail connections.

## Newsletter Management application requirements

- Derive newsletter sender identity in memory while processing sources.
- Detect `List-Unsubscribe` and `List-Unsubscribe-Post` headers in memory.
- Store only the minimum encrypted metadata required to perform a supported RFC one-click POST action.
- List newsletter sources, last-seen time, support status, and action history.
- Require per-sender confirmation before a one-click request.
- Execute only `List-Unsubscribe-Post: List-Unsubscribe=One-Click`; show `mailto:` and ordinary links for manual completion.
- Redact sensitive unsubscribe values in storage, logs, and UI errors.

## Technical architecture

- **Frontend/server:** Next.js App Router with TypeScript.
- **Runtime/package manager:** Bun.
- **Database:** Neon Postgres with Drizzle migrations and typed data access.
- **Hosting:** Vercel Hobby.
- **Authentication:** Auth.js plus Google OAuth.
- **Email events:** Gmail API watch → Google Cloud Pub/Sub → authenticated Vercel webhook → generic application dispatcher.
- **First application output:** Discord incoming webhooks.

Sensitive credentials are encrypted before persistence. Pub/Sub validates Google OIDC tokens and expected audience; cron validates its secret; OAuth uses state and PKCE.

## Core data entities

| Entity | Purpose |
| --- | --- |
| `accounts` | First-class ownership root, separate from authentication identity and mailboxes. |
| `mailbox_connections` | Connected Gmail mailbox, encrypted credentials, watch and sync status; owned by `account_id`. |
| `email_routes` | Per-mailbox plus-address tag mapped to one application module. |
| `email_sources` | Minimal Gmail retrieval locator, chosen route, and derived forwarding flag; no email content. |
| `email_application_runs` | Source processing outcome per application and handler version. |
| `watch_rules` | Deal Me In matching criteria and price thresholds. |
| `deal_offers` | Derived Deal Me In product/price candidates. |
| `discord_destinations` | Encrypted Deal Me In Discord webhook configuration. |
| `alerts` | Idempotent Discord delivery record for a qualifying offer. |
| `newsletter_sources` | Derived Newsletter Management sender identity and unsubscribe capability. |
| `unsubscribe_actions` | Confirmed unsubscribe request audit record. |

## Deployment and environments

- Development, Preview, and Production use separate Neon databases/branches.
- Vercel automatic Git deployments use the configured `ci:build` command to migrate the target database before each Preview or Production build.
- Each PR deploys to its Vercel-provided preview URL.
- Google OAuth callback URLs and Pub/Sub push endpoints must be updated to the exact preview URL before full email integration testing.
- Production uses the stable Vercel production URL for OAuth and Pub/Sub.

## Acceptance criteria

- The allowed Google account can sign in; other Google accounts cannot.
- A separately authorized Gmail inbox can be connected once and supply routed events to enabled applications through configured plus-address tags.
- A qualifying deal is reflected in Deal History and Discord within a few minutes under normal provider delivery.
- Multiple matching offers in one email become multiple catalog entries and independent eligible alerts.
- No persisted database record contains email body, HTML, subject, excerpt, or attachment content.
- Gmail source retrieval works through a deep link or copyable Gmail search query.
- Duplicate Gmail/Pub/Sub events do not duplicate source records, application runs, offers, or Discord alerts.
- One-click unsubscribe cannot execute without explicit per-action confirmation.
- `+deals` and `+newsletter` messages route only to their configured applications, and forwarded messages show the configured forwarding source in Deal Me In notifications.
- Adding a future first-party application requires a module and derived schema only; it reuses Gmail connection, event dispatch, source retrieval, and privacy controls.
