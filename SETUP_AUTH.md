# Switching on accounts

Japan CV Builder uses Supabase for sign-up, log-in, Google sign-in and two-factor codes. Until the two settings below exist, the site still builds and the landing page works, but `/signup`, `/login` and `/app` show "Accounts aren't switched on yet".

Supabase's free plan covers this. Nothing here needs a card.

## 1. Create the Supabase project

1. Sign in at supabase.com and create a project. Pick a region near your users (Tokyo is `ap-northeast-1`).
2. Open Project Settings > API Keys. Copy the **Project URL** and the **publishable key** (starts with `sb_publishable_`). Do not use the secret key anywhere in this app.

## 2. Email sign-up

Authentication > Sign In / Providers > Email: leave it on, with "Confirm email" on. New accounts get a confirmation link before they can log in.

Supabase's built-in mailer is limited to a few emails an hour. Before real traffic, add your own SMTP sender under Authentication > Emails > SMTP Settings (Resend, Postmark, Amazon SES and similar all work).

## 3. Google sign-in

1. In Google Cloud Console, create a project, then APIs & Services > OAuth consent screen. Use "External", fill in the app name and support email, and add the `email` and `profile` scopes.
2. Credentials > Create credentials > OAuth client ID > Web application.
   - Authorized JavaScript origins: `https://japan-cv-builder.vercel.app` and `http://localhost:5179`
   - Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. Copy the client ID and secret into Supabase: Authentication > Sign In / Providers > Google. Turn it on and save.

## 4. Redirect URLs

Authentication > URL Configuration:

- Site URL: `https://japan-cv-builder.vercel.app`
- Redirect URLs: `https://japan-cv-builder.vercel.app/**`, `http://localhost:5179/**`, and if you want Vercel previews to log in too, `https://*-adin-s-projects3.vercel.app/**`

## 5. Two-factor codes

Authenticator-app codes (TOTP) are on by default in Supabase. Check Authentication > Multi-Factor: "TOTP" should be enabled. The app makes every account add an authenticator before it can open the editor, and asks for a code at each new log-in.

There are no recovery codes yet. If someone loses their phone, delete their factor in Authentication > Users > (user) > Multi-factor, after confirming it's really them by replying from their account email. They set up a new authenticator at the next log-in.

## 6. Add the settings

Locally: copy `.env.example` to `.env.local` and fill in both values, then restart `npm run dev`.

On Vercel: Project Settings > Environment Variables, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for Production and Preview, then redeploy.

## Notes

- The rirekisho itself stays in the browser's localStorage, one copy per account. Supabase only holds the email, sign-in details and the two-factor factor.
- The account check runs in the browser. If CVs are ever stored in Supabase, add row level security on those tables. Two-factor is optional, so require `aal2` only for users who have a verified factor (see Supabase's MFA guide), or the code step can be skipped by calling the API directly.
- Japan's privacy law (APPI) expects a privacy notice saying what is collected and why. The landing page's "Your CV stays on your device" section is a start; publish a full privacy policy before promoting the site.
