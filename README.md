# SPPG Digital Secretary

Internal operations hub for the School of Politics, Policy & Governance.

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
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── SPPGLibrary.tsx      # The entire application
├── public/
│   └── sppg-logo.jpg        # SPPG logo
├── .gitignore
├── next.config.js
├── package.json
├── tsconfig.json
└── README.md
```

## Platform Login

The entire platform is behind a login gate.

| Field    | Value                     |
|----------|---------------------------|
| Username | `technology@thesppg.org`  |
| Password | `PGgs$yob#aleRO@`         |

Session persists until the browser tab is closed or the user clicks "Sign out."

To change credentials, edit `PLATFORM_USERNAME` and `PLATFORM_PASSWORD` in `components/SPPGLibrary.tsx`.

## Department Admin Passcodes

| Department              | Passcode         |
|------------------------|------------------|
| Technology (HLE)       | `HLE-SPPG-2026` |
| Admissions             | `ADM-SPPG-2026` |
| Student Affairs (SAO)  | `SAO-SPPG-2026` |
| Faculty Liaison (FLO)  | `FLO-SPPG-2026` |
| Finance                | `FIN-SPPG-2026` |
| Public Leaders Network | `PLN-SPPG-2026` |
| EA to the CEO          | `CEX-SPPG-2026` |

## Experience Lead Passcode

| Role             | Passcode         |
|------------------|------------------|
| Experience Lead  | `EXL-SPPG-2026` |

## Toolbox (Technology-managed)

The Toolbox tab lists all platforms and tools SPPG uses. Only the Technology department can add/edit/remove tools using the Technology admin passcode (`HLE-SPPG-2026`).

## Features

- **Platform login gate** with SPPG branding and logo
- **SPPG Toolbox** — managed by Technology, visible to all
- 7 department libraries with compartmentalized access
- SOPs per department (always public)
- Experience Lead dashboard with calendar + event management
- Self-service admin per department
- Zoom link management with availability
- Google Drive recording links
- SPPG calendar with emergency event support
- Global search, pinning, visibility controls
- Sign out button in navbar
