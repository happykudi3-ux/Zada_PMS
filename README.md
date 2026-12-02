# Zada Zada PMS

Performance Management System for Zada Zada Company, built on HR Policy §11.

- **People & goals**: sidebar with search and department filters; goal cards with target, weight, status (Not started → Completed) and progress slider; add, edit or remove goals
- **Mid-Year (Oct) and Year-End (Apr) reviews**: role KRAs (70%) and competencies (30%), self and reviewer ratings on a 1–5 scale, live weighted score and band
- **Directory**: reviewer mapping, increment eligibility and data gaps
- **Framework**: cycle, review steps, rating scale and rules
- **Calibration**: all scores side by side, band spread, CSV copy
- **Increments**: editable band-to-increment matrix (annual, subject to management approval)

Single static `index.html`, no build step. Deploys on Vercel as a static site.

Ratings are stored in the browser's localStorage only. Personal details (phone, address, date of birth) are not included.
