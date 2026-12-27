# Ramayana Daily

One small part of Valmiki’s Ramayana, every day. One codebase makes both the Android app and the website.

- **Built with:** Expo (React Native + Expo Router), Supabase for accounts and saved progress, RevenueCat for the Google Play subscription, and reminders that run on the phone.
- **Content:** the first 21 days (all of Bala Kanda) are in `src/content/bala-kanda.json`. Days 1 to 21 are free; later days need a subscription.
- **Before launch:** a knowledgeable reader should go through `src/content/REVIEW-NOTES.md` (verse numbers and a few story details).

## What the app does

| Screen | What it does |
| --- | --- |
| Welcome | Two or three short steps, then picks a reminder time (phone only). |
| Today | The day’s story (and picture, from V2), verse with meaning, thought for today and a Reflect question. “Aa” changes the text size. “I’ve read today’s part” marks the day. |
| Journey | Streak (with one free rest day a week), the 21 days, and the seven Kandas. Also sign out, delete account and the privacy link. |
| Reminder | Daily reminder time and days (phone only). |
| Subscription | Yearly or monthly through Google Play. Opens after Day 21. |
| Sign in | A code by email (6 digits on this project, valid for 30 minutes), no password. Saves progress across devices. |
| Privacy | A starting privacy policy, needed for Google Play. |

One new day opens each calendar day. Past days can always be read again.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
cp .env.example .env      # then fill in the keys you have; all are optional
npm run web               # opens the website in your browser
npm run android           # opens on an Android phone with the Expo Go app
```

Set `EXPO_PUBLIC_UNLOCK_ALL=true` in `.env` to open all 21 days at once while reviewing.

Subscriptions need a real build of the app (not Expo Go): `npx eas-cli@latest build --profile development --platform android`.

## Add the AI pictures (V2)

1. Save each picture as `assets/pictures/day-01.jpg`, `day-02.jpg`, and so on. Wide pictures work best (about 1600 × 900).
2. Add a line for each in `src/content/pictures.ts`, for example `1: require('../../assets/pictures/day-01.jpg'),`

The “picture idea” for each day is in `src/content/bala-kanda.json`.

Until a day has a picture, the Today screen shows no picture block at all.

## Switch on accounts (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, click **New query**, paste all of `supabase/schema.sql` and press **Run**. It sets up row level security and the API access the app needs, so it works whatever was ticked when the project was made. It is safe to run again, and you must run it again whenever the file changes (for example, it now includes the function behind “Delete my account”).
3. Add an email sender first: **Authentication > Emails > SMTP Settings** (for example a free account at Resend or Brevo). Supabase's built-in sender only reaches the project's own team, and it won't let you edit the email templates.
4. Then, in **Authentication > Emails**, put `{{ .Token }}` in both the **Confirm sign up** and the **Magic Link** templates, so the email shows the code (for example: `Your Ramayana Daily code is {{ .Token }}`). A first-time reader gets "Confirm sign up"; a returning reader gets "Magic Link". Save each one.
5. Open **Project Settings > API Keys**. Copy the **Project URL** and the **Publishable key** (starts with `sb_publishable_`) into `.env` as `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`. Never use the secret key in the app.

The code is 6 digits (valid for 30 minutes), set by "Email OTP Length" in the Email provider settings under **Authentication**. The app accepts 6 to 10 digits, so changing this later needs no app update.

Until step 3 and 4 are done, sign-in won't work, but the rest of the app does: progress is saved on the device.

## Switch on the subscription (Google Play + RevenueCat)

1. In Google Play Console, create the app with package name `com.shanox.epics`, and add two subscriptions (yearly and monthly).
2. In [RevenueCat](https://www.revenuecat.com), add the Android app, connect Google Play, and add the two products.
3. Create an entitlement called `full_access` and attach both products. Make one offering with an **Annual** and a **Monthly** package.
4. Copy the Android public API key (starts with `goog_`) into `.env` as `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`.

For cloud builds, add the same `EXPO_PUBLIC_…` values as EAS environment variables (`npx eas-cli@latest env:create`), because `.env` is not uploaded.

## Build and publish

- **Android app:** `npx eas-cli@latest build --profile production --platform android`, then `npx eas-cli@latest submit --platform android`.
- **Website:** `npm run build:web` makes a `dist` folder that any static host can serve (for example Netlify, Vercel or Cloudflare Pages). Send every unknown path to `index.html`.

## Checks

```bash
npm run typecheck
npm run lint
npm test
```

## Not in this first version

- Audio of the stories (the design has a player; it will come once recordings exist).
- Pictures (V2). Days with no picture show none; add them as described above.
- The RevenueCat → Supabase webhook that opens paid days on the website for app subscribers.
