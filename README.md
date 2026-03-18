# SPPG Digital Library

Internal resource hub for the School of Politics, Policy & Governance.

## Quick Deploy to Vercel

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com), import the repo
3. Vercel auto-detects Next.js — click **Deploy**
4. Done. No environment variables needed.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
sppg-digital-library/
├── app/
│   ├── globals.css          # Global styles + fonts
│   ├── layout.tsx           # Root layout with metadata
│   └── page.tsx             # Main page (imports SPPGLibrary)
├── components/
│   └── SPPGLibrary.tsx      # The entire library application
├── public/                  # Static assets (add favicon here)
├── .gitignore
├── next.config.js
├── package.json
├── tsconfig.json
└── README.md
```

## Passcodes

### Department Admin Passcodes

Share each code **only** with the respective department head.

| Department              | Passcode         |
|------------------------|------------------|
| Technology (HLE)       | `HLE-SPPG-2026` |
| Admissions             | `ADM-SPPG-2026` |
| Student Affairs (SAO)  | `SAO-SPPG-2026` |
| Faculty Liaison (FLO)  | `FLO-SPPG-2026` |
| Finance                | `FIN-SPPG-2026` |
| Public Leaders Network | `PLN-SPPG-2026` |
| EA to the CEO          | `CEX-SPPG-2026` |

### Experience Lead Passcode

| Role                   | Passcode         |
|------------------------|------------------|
| Experience Lead        | `EXL-SPPG-2026` |

### How Department Admin Works

1. Navigate to any department
2. Click the **🔐 Admin** button (top-right of department header)
3. Enter the department passcode
4. Admin panel unlocks with an **⚙ Admin** tab
5. From there, departments can:
   - **Add / Edit / Delete resources** (documents, links, templates, etc.)
   - **Add / Edit / Delete SOPs** (Standard Operating Procedures)
   - **Change visibility** (Public / Internal / Restricted) per resource
   - **Pin / Unpin** resources to the top
   - **Add / Edit / Delete Zoom links** (for departments with Zoom accounts)
   - **Update Google Drive recording links**
6. Click **Lock** to exit admin mode

### How Experience Lead Works

1. Click **🎯 Experience Lead** in the sidebar (under "Special Access")
2. Enter the Experience Lead passcode
3. Access three tabs:
   - **📅 Calendar** — Interactive calendar with ability to **add new events** (click "+ Event") and **click any event to edit it**. Supports event types: Statutory, Flagship, Deadline, Internal, Recurring, Emergency.
   - **📋 Events** — Full event list with add/edit/delete for each event
   - **📋 All SOPs** — Bird's-eye view of every department's SOPs
4. Once unlocked, the Experience Lead can return to this view anytime from the sidebar without re-entering the passcode (for that session)

### How SOPs Work

- Every department has a dedicated **SOPs tab** visible to everyone (no passcode needed)
- SOPs are always public — they cannot be hidden or restricted
- The sidebar has an **"All SOPs"** quick access link showing every department's SOPs in one view
- Department admins manage their own SOPs through the Admin panel
- The Experience Lead and CEO can browse all SOPs from the Experience Lead dashboard or the "All SOPs" hub

### Changing Passcodes

Passcodes are stored in `components/SPPGLibrary.tsx`:
- Department codes: `DEPT_PASSCODES` object
- Experience Lead code: `EXPERIENCE_LEAD_PASSCODE` constant
Edit and redeploy to change.

## Data Persistence

Currently uses **localStorage** — data persists per browser.
This is suitable for an internal tool where departments occasionally update links.

### Upgrading to a Database (Future)

When ready, swap the `Storage` object in `SPPGLibrary.tsx` with calls to:
- **Supabase** (free tier, recommended) — PostgreSQL with REST API
- **Firebase Realtime Database** — simple key-value storage
- **Vercel KV** — Redis-based, built into Vercel

The `Storage` abstraction makes this a ~20-line change.

## Features

- 7 department libraries with compartmentalized access
- **SOPs section per department** — always public, accessible to everyone (CEO, Experience Lead, all staff)
- **All SOPs hub** — consolidated view of every department's SOPs in one page
- **Experience Lead role** with dedicated passcode:
  - Calendar management (add/edit/delete events including emergency events)
  - Full event list with CRUD operations
  - Bird's-eye SOP oversight across all departments
- Restricted departments (Finance, EA to CEO) with gate + public file viewing
- Self-service admin panel per department (no code changes needed for day-to-day updates)
- Zoom link management with availability schedules
- Google Drive recording links organized by Zoom host account
- SPPG calendar with statutory, flagship, deadline, internal, recurring, and emergency events
- Global search across all department resources
- Resource filtering by type and keyword
- Pin important resources to the top
- Visibility controls (Public / Internal / Restricted)
