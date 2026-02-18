# APAC Innovation Exchange

An **AI-enhanced membership and collaboration platform** built for the APAC Innovation Exchange as a real-world client project during my Software Engineering degree. This repository is a **portfolio snapshot** of the codebase at the end of our delivery—the project has since been continued, reworked, and handed over to the client.

---

## Project context

- **Client:** APAC Innovation Exchange (project owner: Chris Hall)  
- **Delivery:** Developed as part of a degree unit (FIT4002), using **Agile methodology** and project management principles taught on the course.  
- **Process:** We ran **weekly demos** with the client to iterate on the UI and prioritise features.  
- **Repos:** Development was done across **three separate repositories** (API, frontend, CMS). They are combined here for easier portfolio viewing.

---

## Repository structure

| Folder | Description |
|--------|-------------|
| **[apac-api-main](./apac-api-main/)** | Backend REST API (Node.js, Express, Prisma, PostgreSQL). Auth, profiles, content, **Gemini-powered chatbot**. |
| **[apac-ix-main](./apac-ix-main/)** | Member-facing Next.js app: auth, onboarding, profile management, member discovery, content hub, **AI chatbot UI**. |
| **[apac-cms-main](./apac-cms-main/)** | Internal admin dashboard (AdminJS) for content and data management, connecting to the same database. |

Each subfolder has its own **README** with setup, env vars, and deployment notes.

---

## Technologies used

- **Backend (API):** Node.js, Express 5, TypeScript, Prisma, PostgreSQL, **Google Gemini (Generative AI)** for the chatbot, JWT + bcrypt for auth, Google OAuth, nodemailer (email verification), Google Cloud Storage, Jest.  
- **Frontend (IX):** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Radix UI, Zustand, React Hook Form + Zod, HeyGen (optional avatar), Google OAuth, Jest, Playwright.  
- **CMS:** Node.js, Express, AdminJS v7, `@adminjs/sql` (PostgreSQL).  
- **DevOps / tooling:** ESLint, Prettier, Husky + lint-staged, GitHub Actions (CI), Google Cloud App Engine (staging).

---

## Highlights

### AI chatbot (Gemini integration)

- **Backend:** Chat is handled in `apac-api-main` using **Google Gemini** (`@google/generative-ai`, model `gemini-2.0-flash-lite`). Incoming messages are analysed to extract **skill tags** from the platform’s skill list; the service then fetches relevant **members, events, and news** and returns a structured reply with links. Chat history is stored per session in PostgreSQL.  
- **Frontend:** The member app exposes a chat UI (and optional HeyGen avatar) that talks to the API via a proxy; sessions are persisted so conversations continue across visits.

### Authentication

- **Email/password:** Registration with email verification (nodemailer), login with bcrypt and JWT.  
- **Google OAuth:** Sign-in and account linking on both API and frontend.  
- **Guarded routes:** Next.js middleware and API auth middleware protect member and admin flows; onboarding and verification states are enforced.

### Member experience

- **Guided onboarding** — multi-step flow (personal details, expertise, collaboration goals, privacy).  
- **Profile management** — tabbed dashboard for personal info, employment, education, skills, certifications, collaboration preferences.  
- **Member discovery** — searchable, filterable directory (industries, regions, availability) to find collaborators across APAC.  
- **Content hub** — events, news, reports, media, courses with carousels, filters, and detail pages.

### CMS

- AdminJS dashboard that **introspects the same PostgreSQL schema** and provides generated CRUD UI for content and data—no duplicate API surface.

---

## Quick start (high level)

1. **API:** See [apac-api-main/README.md](./apac-api-main/README.md) — Node 14+, PostgreSQL, Prisma, `.env` from template, `npm run dev` (default port 3000).  
2. **Frontend:** See [apac-ix-main/README.md](./apac-ix-main/README.md) — Node 18+, `npm install` then `npm run dev` (e.g. port 3000); configure `.env.local` (backend URL, Google OAuth, HeyGen if used).  
3. **CMS:** See [apac-cms-main/README.md](./apac-cms-main/README.md) — Same Node/PostgreSQL; point `DATABASE_URL` at the API’s database, then `npm run dev`.

The frontend expects the API to be running (e.g. `http://localhost:3001` in dev); the CMS only needs the shared database.

---

## Staging (as of snapshot)

- **API:** `https://api-staging-dot-apac-innovation-exchange-temp.ts.r.appspot.com`  
- **Frontend:** `https://staging-dot-apac-innovation-exchange-temp.ts.r.appspot.com/`

---

## Development team (at time of project)

- **Jamie Gary Harrison** — Product Manager / Product Owner  
- **Tharith Yeak** — Frontend Lead  
- **David Batonda** — Backend Lead / QA Lead  
- **Mishal F A O A Alhaidar** — Scrum Master  
- **Zilei Chen** — DevOps / System Architect  

Contact details are in [apac-ix-main/README.md](./apac-ix-main/README.md).

---

*This snapshot is intended for portfolio use to show scope, tech choices, and delivery approach for a real client project during my degree.*
