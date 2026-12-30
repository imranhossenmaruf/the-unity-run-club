<div align="center">

# 🏃‍♂️ The Unity Run Club 🏃‍♀️

### One club. One community. Every runner welcome. 💚🧡

**Open-source running club platform — website, leaderboard, QR attendance, jersey shop & GPS tracker, built in Cumilla, Bangladesh 🇧🇩**

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Good First Issues](https://img.shields.io/github/issues/imranhossenmaruf/the-unity-run-club/good%20first%20issue?label=good%20first%20issues&color=7057ff)](https://github.com/imranhossenmaruf/the-unity-run-club/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
[![Website](https://img.shields.io/badge/🌐_website-theunityrunclub.com-orange.svg)](https://theunityrunclub.com)
[![Stars](https://img.shields.io/github/stars/imranhossenmaruf/the-unity-run-club?style=social)](https://github.com/imranhossenmaruf/the-unity-run-club/stargazers)
[![Forks](https://img.shields.io/github/forks/imranhossenmaruf/the-unity-run-club?style=social)](https://github.com/imranhossenmaruf/the-unity-run-club/forks)

[**🌐 Live Website**](https://theunityrunclub.com) · [**🐛 Report a Bug**](https://github.com/imranhossenmaruf/the-unity-run-club/issues/new) · [**💡 Request a Feature**](https://github.com/imranhossenmaruf/the-unity-run-club/issues/new) · [**🤝 Contribute**](CONTRIBUTING.md)

</div>

---

## ✨ Why this project?

Small running clubs deserve great software too — without paying for expensive platforms. **The Unity Run Club** is a complete, real-world club system that any community can fork, adapt and run for free:

- 🆓 **Free & open source** — MIT license, use it for your own club
- 📱 **Mobile-first** — runners join, shop and track from their phones
- 🌍 **International by design** — English/Bangla, multi-currency pricing by visitor location
- ⚡ **Fast & simple** — plain HTML/CSS/JS, no build step, deploys on Cloudflare Pages
- ❤️ **Built by runners, for runners** — every feature came from real club needs

> ⭐ **If this helps your club, give it a star — and fork it to make it yours!**

## 📸 Screenshots

> 🖼️ Screenshots coming soon — see the live site at [theunityrunclub.com](https://theunityrunclub.com)

<!-- Add screenshots here: home, leaderboard, shop, tracker -->

## 🚀 Features

| | Feature | What it does |
|---|---|---|
| 🏠 | **Club website** | Home, events, news/blog, race calendar, route finder, sponsor & contact pages |
| 👥 | **Members** | Sign-up with email verification, auto-approval, automatic member numbers (`URC-0001`), public directory, profile badges |
| 🏆 | **Leaderboard** | Monthly rankings from synced runs, Monthly Champion, Strava connection |
| 📷 | **QR attendance** | Permanent profile QR code, authorised volunteer scanner, duplicate same-day scans blocked |
| 👕 | **Jersey shop** | Cart, sizes, detailed address form, international phone dropdown |
| 💳 | **Embedded checkout** | Card, PayPal, Google Pay, Apple Pay & Satispay via Stripe — on your own page, price switches by visitor location |
| 🛰️ | **GPS run tracker** | Login-only tracker with autopause, voice km splits, intervals, ghost run, offline support & GPX export |
| 🗺️ | **Route finder** | Walking routes on a zoomable map, distance-based suggestions |
| 📰 | **News & blog** | Daily running stories, race calendar for Bangladesh |
| 🔐 | **Admin panel** | Separate unlinked `/admin` for members, events, news, orders & settings |
| ✉️ | **Automatic email** | Registration, verification, order & form confirmations via Resend |
| 🤖 | **AI chat helper** | Optional Gemini-powered visitor chat that emails the conversation to visitor & club |
| 🌐 | **Two languages** | English by default, Bangla when the visitor's browser language is Bangla |

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| 🎨 Frontend | Plain HTML / CSS / JavaScript (no build step) |
| ☁️ Hosting & API | Cloudflare Pages + Pages Function (`_worker.js`) |
| 🗄️ Database & Auth | Supabase (Postgres + Auth) |
| 💳 Payments | Stripe (card, PayPal, Google Pay, Apple Pay, Satispay) |
| ✉️ Email | Resend |
| ⌚ Run sync | Strava API |

## ⚡ Quick start

1. **Fork & clone** this repo 🍴
2. **Supabase** — create a project, enable email auth, create the tables your deployment needs (members/profiles, runs, events, news, orders, site settings)
3. **Configure** — replace the placeholders in the code:
   - `YOUR_PROJECT_REF` → your Supabase project ref
   - `YOUR_SUPABASE_PUBLISHABLE_KEY` → your Supabase publishable (anon) key
   - `YOUR_STRAVA_CLIENT_ID` → your Strava API client ID (optional)
   - `01XXXXXXXXX` → your club's official WhatsApp/phone number
   - `admin@example.com` → your admin email
   - Club name, domain, social links and prices → your own
4. **Cloudflare Pages** — deploy this folder; set the secrets listed in [`.env.example`](.env.example) under Settings → Variables and Secrets. 🔑 **Never commit real secret values**
5. **Stripe** — enable your payment methods, add webhook `https://your-domain.example/api/stripe/webhook`
6. **Resend** — verify your sending domain for confirmation emails

Local preview: `npx serve .` — API features need the Cloudflare/Supabase/Stripe setup above.

## 🤝 Contributing — runners & developers welcome!

You don't need to be an expert. Designers, translators, testers and first-time contributors are all welcome. 💪

1. 👀 Browse [**good first issues**](https://github.com/imranhossenmaruf/the-unity-run-club/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) — small, clearly described tasks
2. 🍴 Fork the repo and create a branch
3. 🛠️ Make your change, test it on mobile width too
4. 🔀 Open a pull request — see [CONTRIBUTING.md](CONTRIBUTING.md)

**Ideas we'd love help with:** 🌐 more languages · 📱 mobile polish · 🎨 design improvements · 🐛 bug fixes · 📖 documentation · ⌚ more watch/run sync options

## 🗺️ Roadmap

- [ ] 📸 Screenshots & demo video in this README
- [ ] 🌐 More languages for the website
- [ ] 📱 Tracker app improvements (offline maps, better splits)
- [ ] 🏅 Event registration with bib numbers
- [ ] 🎽 More shop products & size guides
- [ ] 🤖 AI chat helper for every club that forks this

## 🌍 Community

- 🌐 **Website:** [theunityrunclub.com](https://theunityrunclub.com)
- 📘 **Facebook page:** [The Unity Run Club](https://www.facebook.com/share/14z5LkBTt7X/)
- 👥 **Facebook group:** [Join the group](https://www.facebook.com/share/g/18GFdb2TZD/)
- 📸 **Instagram:** [@unityrunclub.urc](https://www.instagram.com/unityrunclub.urc)

## 📄 License

MIT — see [LICENSE](LICENSE). Use, copy and adapt this code for your own club; please keep the copyright notice.

---

<div align="center">

### 🏃 Run together. Grow together. 💚

**⭐ Star this repo · 🍴 Fork it for your club · 🤝 Send a pull request**

Made with ❤️ in Cumilla, Bangladesh 🇧🇩

</div>
