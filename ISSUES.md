# Good first issues

Copy these into GitHub Issues with labels `good first issue` and `help wanted`.

## 1. Mobile menu button does not open on small screens
Labels: good first issue, help wanted, bug, mobile
The three-line (hamburger) menu button at the top does not open the menu in mobile view, while desktop mode works. Reproduce at ~390px width, find why the tap handler/menu panel fails, and fix it without breaking desktop navigation. Please include before/after screenshots at mobile width.

## 2. Add Italian translation strings
Labels: good first issue, help wanted, translation
The site is English by default with Bangla for Bangla browsers. Add Italian as a third language option following the existing language pattern, covering navigation, join, shop and checkout labels. Native/fluent Italian speakers especially welcome.

## 3. Polish shop product cards on mobile
Labels: good first issue, help wanted, design, mobile
Shop cards (jersey, cap, medal) leave an empty column and uneven spacing on some widths. Make the grid balanced and centred on mobile and desktop, keep the WhatsApp order button inside the layout, and remove misleading badges from coming-soon items.

## 4. Leaderboard empty-state message
Labels: good first issue, help wanted, bug
When a month has totals but the runner row list is empty (or still loading), the leaderboard jumps straight to "How to get on the leaderboard" with no explanation. Add a clear loading state and an empty-state message ("No synced runs yet this month") so visitors are not confused.

## 5. Write a setup guide for other running clubs
Labels: good first issue, help wanted, documentation
Expand the README setup section into a step-by-step guide (Supabase tables, Cloudflare Pages deploy, Stripe webhook, Resend domain) so another club can fork and launch without guessing. Screenshots welcome; use placeholders only, never real keys or member data.
