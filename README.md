# PayNest HR — Payroll & HR Software

Website #134 in the professional websites pipeline. Original fictional brand:
payroll, attendance, leave, recruitment and performance software for
Bangladeshi teams, priced per employee in ৳.

## Pages
- `index.html` — hero with live December payroll preview (approve button),
  customer logos, five module cards, monthly/yearly pricing with cost
  calculator, testimonials, security, FAQ, newsletter
- `features.html` — interactive module explorer (payroll, attendance, leave,
  recruitment, performance), Bangladesh-specific details, time-saved ROI
  calculator, integrations
- `pricing.html` — Starter ৳149 / Growth ৳249 / Scale ৳399 per employee,
  monthly/yearly toggle (−20%), employees × plan cost calculator, full
  feature-comparison table, pricing FAQ
- `dashboard.html` — the workspace (opens with a seeded Nirbhar Technologies
  Ltd workspace, or your own after signup): Overview KPIs (headcount, this
  month's net payroll, pending leave, attendance today), department and
  payroll-trend charts, hiring pipeline, notifications; Employees directory
  (search, department/status filter, sort, add/edit/delete, detail view, CSV
  export); Payroll run flow (choose month + allowance → review
  gross/tax/provident fund/net per employee → approve & pay → payslips,
  history, payslip view/print, CSV export); Attendance (mark
  present/late/absent/on-leave, today summary, department monthly summary);
  Leave (approve/reject, apply for leave, balances, status filter);
  Announcements (post + feed); Settings (company profile + plan, admin
  profile, password change, preference toggles, reset workspace, logout)
- `about.html`, `faq.html`, `contact.html` (working form with reference number)
- `login.html`, `signup.html` (company + admin + plan), `forgot.html`
  (6-digit reset code)

## Front-end behaviour
Static HTML/CSS/JS, GitHub Pages compatible, phone-responsive, dark/light
theme. Seeded workspace: 22 Bangladeshi employees across 7 departments, two
paid payroll runs (Oct + Nov 2026), pending leave requests, candidates and
announcements. Employees, payroll runs, attendance, leave, announcements and
settings persist per user in `localStorage` and survive reload. Passwords are
stored only as salted hashes and never sent anywhere.

Design: warm plum/violet + amber on cream, Georgia serif headlines, dark plum
workspace sidebar — distinct from PocketBank's royal-blue + lime phone-first
look and SendSwift's emerald/coral. Photography: 18 free-license Pexels
photos in `images/` (see `images/SOURCES.md`), visually audited, no
hotlinking.
