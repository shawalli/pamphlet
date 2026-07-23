# Phase 1 external setup

Complete this after the Phase 1 PR reaches a Vercel Preview deployment. These steps configure Google Cloud; they cannot be completed safely from source code alone.

## 1. Apply the migration

1. Ensure `drizzle/0001_gmail_event_platform.sql` and `drizzle/meta/_journal.json` are in the merged PR.
2. For local development, set the development `DATABASE_URL` in `.env.local` and run `bun run db:migrate`.
3. Vercel should use the configured `ci:build` command (`bun run db:migrate && bun run build`) so Preview and Production migrate their own Neon targets before deployment.

## 2. Enable Gmail and create Gmail OAuth credentials

1. In the existing **Pamphlet** Google Cloud project, open **APIs & Services → Library** and enable **Gmail API** and **Cloud Pub/Sub API**.
2. In **APIs & Services → OAuth consent screen**, add the Gmail read-only scope: `https://www.googleapis.com/auth/gmail.readonly`.
3. Use the existing web OAuth client or create a separate Gmail web client. Add these authorized redirect URIs:
   - `http://localhost:3000/api/gmail/callback`
   - the exact Preview URL followed by `/api/gmail/callback`
   - `https://pamphlet-kappa.vercel.app/api/gmail/callback` (or your current production URL)
4. Add `GMAIL_CLIENT_ID` and `GMAIL_CLIENT_SECRET` to local, Preview, and Production Vercel environments. You may omit them only when deliberately reusing `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

## 3. Configure Pub/Sub

1. Create a topic, for example `pamphlet-gmail`, in **Pub/Sub → Topics**.
2. Grant `gmail-api-push@system.gserviceaccount.com` the **Pub/Sub Publisher** role on that topic. Gmail cannot publish watch events without this grant.
3. Create a dedicated service account, for example `pamphlet-pubsub-push`, with no application permissions.
4. Grant the Google-managed Pub/Sub service agent (`service-PROJECT_NUMBER@gcp-sa-pubsub.iam.gserviceaccount.com`) **Service Account Token Creator** on that dedicated service account, so Pub/Sub can mint its OIDC push token.
5. Create a push subscription for the topic. Set its endpoint to `https://your-deployment/api/gmail/events`, enable authentication, select the dedicated service account, and set the OIDC audience to that same endpoint URL.
6. Set these environment variables for the matching deployment:
   - `GMAIL_PUBSUB_TOPIC=projects/PROJECT_ID/topics/pamphlet-gmail`
   - `GMAIL_PUBSUB_AUDIENCE=https://your-deployment/api/gmail/events`
   - `GMAIL_PUBSUB_SERVICE_ACCOUNT=pamphlet-pubsub-push@PROJECT_ID.iam.gserviceaccount.com`
7. For Preview testing, create a Preview-specific subscription and change only the Preview endpoint/audience. Restore the Production subscription endpoint/audience after testing.

## 4. Verify the complete connection

1. In Vercel, set `APP_URL` to the matching deployment URL and set a high-entropy `APP_ENCRYPTION_KEY` and `CRON_SECRET`.
2. Visit **Settings → Connect Gmail**, authorize a test inbox, and confirm it appears as healthy. The Gmail inbox may differ from the Google account used to sign in to Pamphlet.
3. Add a `+deals` route using the temporary `source-index` application, then email the connected inbox at `<mailbox>+deals@gmail.com`.
4. Confirm a Pub/Sub delivery returns HTTP 200 and creates only a locator/source record and one application-run record—never email body, subject, HTML, or attachments.
5. Send a message forwarded from `shawn.p.wallis@gmail.com` and confirm only the derived forwarding label is stored.
6. Verify Vercel Cron is enabled and calls `/api/cron/gmail-watches` daily. Vercel sends `Authorization: Bearer $CRON_SECRET` automatically when that variable is configured.
