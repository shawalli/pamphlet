# Phase 0 external setup

Complete these steps before checking the external Phase 0 tasks in `.spec/mvp-tasks.md`.

## 0. Install Bun locally

1. In Terminal, run `curl -fsSL https://bun.sh/install | bash`.
2. Open a new terminal window so the Bun install path is loaded.
3. Run `bun --version`; it must report Bun 1.2 or newer.
4. From the repository root, run `bun install` after the source changes are pulled.

## 1. Create Neon databases

1. In the Neon console, create a project named **Pamphlet**.
2. Keep the default branch for Production and create `development` and `preview` branches.
3. From each branch’s **Connection Details**, copy the pooled connection string.
4. Keep the Production URL private. It belongs only in GitHub/Vercel secrets, never `.env.local`.
5. Put the development URL in local `.env.local` as `DATABASE_URL`.

## 2. Create the Vercel project

1. Import this GitHub repository into Vercel and select the Bun/Next.js defaults.
2. In **Project Settings → Git**, disable automatic deployments. GitHub Actions will migrate before it deploys.
3. In **Project Settings → General**, copy the project ID; in team settings, copy the organization ID.
4. Create a Vercel token with access to this project.
5. In **Project Settings → Environment Variables**, add the values from `.env.example` for Preview and Production. Use separate `DATABASE_URL` values.
6. Deploy Production once after the GitHub secrets below are configured; record the resulting production URL.

## 3. Create Google OAuth credentials

1. In Google Cloud Console, create a project named **Pamphlet**.
2. Open **APIs & Services → OAuth consent screen**, select External, set the app name/support email, and add `shawn.p.wallis@gmail.com` as a test user while the app is unverified.
3. Open **Credentials → Create Credentials → OAuth client ID**, choose **Web application**, and create the client.
4. Add local callback `http://localhost:3000/api/auth/callback/google`.
5. After each Vercel Preview deployment, add that exact URL plus `/api/auth/callback/google` before testing login.
6. Add the stable Production URL plus `/api/auth/callback/google` before testing production login.
7. Copy client ID and client secret into local `.env.local`, Vercel Preview, and Vercel Production environment variables.

## 4. Configure GitHub Actions secrets

1. In GitHub **Settings → Secrets and variables → Actions**, create `PREVIEW_DATABASE_URL` with the Neon preview URL.
2. Create `PRODUCTION_DATABASE_URL` with the Neon production URL.
3. Create `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` from the Vercel setup.
4. Push this branch and open a PR; verify the **Verify** workflow runs first.
5. After the preview environment variables exist in Vercel, verify **Deploy Preview** migrates Preview before it deploys.

## 5. Generate application secrets

1. Run `openssl rand -base64 32` twice.
2. Use the first result as `AUTH_SECRET` and the second as `APP_ENCRYPTION_KEY`.
3. Run it once more for `CRON_SECRET`.
4. Add the three values to local `.env.local`, Vercel Preview, and Vercel Production.
5. Set `ALLOWED_GOOGLE_EMAILS=shawn.p.wallis@gmail.com` in Preview and Production.

## 6. Verify Phase 0 manually

1. Run `bun install`, copy `.env.example` to `.env.local`, add development values, and run `bun run db:migrate`.
2. Start `bun run dev` and sign in as `shawn.p.wallis@gmail.com`.
3. Confirm another Google account reaches the unauthorized page.
4. In Preview and Production, repeat sign-in/sign-out after registering the matching Google callback URL.
