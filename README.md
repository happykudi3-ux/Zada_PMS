# Zada Zada PMS

Performance Management System for Zada Zada Company, built on HR Policy §11. Live at https://zada-pms.vercel.app

- **People & goals**: sidebar with search and department filters; goal cards with target, weight, status (Not started → Completed) and progress slider
- **Mid-Year (Oct) and Year-End (Apr) reviews**: role KRAs (70%) and competencies (30%), self and reviewer ratings on a 1–5 scale, live weighted score and band, release to employee
- **Calibration**, **Increments**, **Directory & access** (admins only), **Framework**

Personal details (phone, address, date of birth) are not stored.

## Who sees what

| Role | Sees | Can do |
|---|---|---|
| Employee | Own goals and reviews | Update progress and status, self-rate, write self-assessment; sees reviewer rating once released |
| Reviewer (Santhosh, Bharath) | Own team + self | Set goals, rate team, release reviews |
| Admin (Kushi, Bharath, Zuhaib) | Everyone | Calibration, increment matrix, directory and access; review anyone except themselves |

These rules are enforced by Supabase row-level security, not just the screen.

## Files

- `index.html` — page shell and styles
- `app.js` — app logic
- `config.js` — Supabase URL and publishable key (key empty = demo mode, data saved in the browser)
- `supabase.js` — Supabase JS client 2.119.2 (self-hosted UMD build)
- `schema.sql` — database tables, access rules and staff seed

## Setting up Supabase (one time)

Project: `mhfhfnllbiglvfjzwxtc` (https://mhfhfnllbiglvfjzwxtc.supabase.co). Steps 1 and 4 are done.

1. Open **SQL Editor → New query**, paste all of `schema.sql`, check the four emails marked `CONFIRM`, and press **Run**.
2. **Authentication → URL Configuration**: set *Site URL* to `https://zada-pms.vercel.app` and add the same URL under *Redirect URLs*.
3. **Authentication → Emails → SMTP Settings**: add your company mail server (e.g. Google Workspace or Hostinger SMTP). Supabase's built-in mailer only sends a few emails an hour, which is not enough for 21 staff.
4. **Project Settings → API Keys**: copy the *publishable* key into `config.js`, commit and push. Vercel redeploys automatically.

Then add any missing sign-in emails in the app under **Directory**.
