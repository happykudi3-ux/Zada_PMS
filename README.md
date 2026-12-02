# Zada Zada PMS

Performance Management System for Zada Zada Company, built on HR Policy §11.

- **Goal sheet**: role-based KRAs (70%) and competencies (30%), self and reviewer ratings on a 1–5 scale, live score
- **Framework**: half-yearly cycle (H1 Apr–Sep, H2 Oct–Mar), review steps, rating scale, score bands, rules
- **Team & reviewers**: employee directory with reviewer mapping, goal template and increment eligibility
- **Calibration**: all scores side by side, band spread, CSV copy
- **Increments**: editable band-to-increment matrix (annual, subject to management approval)

Single static `index.html`, no build step. Deploys on Vercel as a static site.

Ratings are stored in the browser's localStorage only. Personal details (phone, address, date of birth) are not included.
