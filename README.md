# 🏃 The Unity Run Club

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Good First Issues](https://img.shields.io/github/issues/imranhossenmaruf/the-unity-run-club/good%20first%20issue?label=good%20first%20issues&color=7057ff)](https://github.com/imranhossenmaruf/the-unity-run-club/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
[![Website](https://img.shields.io/badge/website-theunityrunclub.com-orange.svg)](https://theunityrunclub.com)

> 🏃 Open-source running club platform — website, leaderboard, QR attendance, jersey shop with Stripe checkout & GPS run tracker. Built in Cumilla, Bangladesh. Fork it for your club!

Open-source website and run-tracking platform for a community running club, built for [The Unity Run Club](https://theunityrunclub.com) in Cumilla, Bangladesh. Fork it, adapt it to your own club, and send pull requests back — contributions from runners and developers anywhere in the world are welcome.

![The Unity Run Club](docs/screenshot.jpg)

## Features

- **Club website** — home, events, news/blog, race calendar, route finder (walking routes on a map), sponsor and contact pages. English by default, Bangla when the visitor's browser language is Bangla.
- **Members** — sign-up with email verification, auto-approval and automatic member numbers (e.g. `URC-0001`), public member directory, profile pages with badges.
- **Leaderboard** — monthly rankings from synced runs, monthly champion, Strava connection.
- **QR attendance** — each member has a permanent profile QR code; authorised volunteers scan it at events, duplicate same-day scans are blocked.
- **Shop & checkout** — jersey shop with cart, size selection, detailed address form, international phone dropdown, and embedded payment on your own page (card, PayPal, Google Pay, Apple Pay, Satispay via Stripe). Price switches automatically by visitor location.
- **Run tracker** — login-only tracking page/app shell (`track.html`) with GPS, autopause, voice km splits, intervals, ghost run, offline support and GPX export. Runs sync to the same account and leaderboard.
- **Admin panel** — separate unlinked `/admin` page for members, events, news, orders and settings.
- **Email** — automatic confirmation mail (registration, verification, orders, forms) via Resend.
- **AI chat helper** — optional Gemini-powered visitor chat that emails a copy of the conversation to the visitor and the club.

## Tech stack

- Plain HTML/CSS/JavaScript front end (no build step)
- Cloudflare Pages + a single Pages Function (`_worker.js`) for APIs
- Supabase (Postgres + Auth) for members, runs, events, orders
- Stripe for payments, Resend for email, Strava API for run sync

## Setup

1. **Supabase** — create a project, create the tables your deployment needs (members/profiles, runs, events, news, orders, site settings), enable email auth. Note your project ref and publishable key.
2. **Configure the code** — replace the placeholders:
   - `YOUR_PROJECT_REF` → your Supabase project ref
   - `YOUR_SUPABASE_PUBLISHABLE_KEY` → your Supabase publishable (anon) key
   - `YOUR_STRAVA_CLIENT_ID` → your Strava API client ID (optional)
   - `01XXXXXXXXX` → your club's official WhatsApp/phone number
   - `admin@example.com` → your admin email
   - Club name, domain, social links and prices to your own.
3. **Cloudflare Pages** — deploy this folder as a Pages project. Set the environment variables/secrets listed in [`.env.example`](.env.example) in Pages → Settings → Variables and Secrets. **Never commit real secret values.**
4. **Stripe** — create a Stripe account, enable the payment methods you want, add the webhook endpoint `https://your-domain.example/api/stripe/webhook`.
5. **Resend** — verify your sending domain for confirmation emails.

Local preview: serve the folder with any static server, e.g. `npx serve .` — API features need the Cloudflare/Supabase/Stripe setup above.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). New here? Look for issues labelled **`good first issue`** and **`help wanted`** — small, clearly described tasks for first-time contributors.

## License

MIT — see [LICENSE](LICENSE). You may use, copy and adapt this code for your own club; please keep the copyright notice.
