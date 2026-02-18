# AI-Enhanced Membership Platform

This project is an intelligent membership and client engagement platform for the **APAC Innovation Exchange**, under the guidance of project owner Chris Hall. *This repository is part of a portfolio snapshot of the codebase at the end of our degree delivery; the project has since been continued and handed over to the client.*

## Goal

The primary goal is to create an AI-powered platform that automates key business processes like marketing, sales, and customer service, moving beyond a traditional membership website to become a comprehensive business tool. The platform will track client behavior, personalize interactions, and leverage AI to optimize sales and engagement.

## Core Features

The platform development will focus on several key areas:

- **AI-Powered Chatbot:** Integration of an NLP-based chatbot (e.g., using OpenAI API) for real-time user support, onboarding assistance, and handling queries.
- **Membership Management:** Secure user registration, profile management, different membership plans, and role-based access control.
- **Collaboration Opportunity:** Connect People from different region for collaboration and innovation opportunity.
- **Content Personalization:** Dynamic dashboards and content feeds tailored to individual user preferences and engagement history.
- **Data Collection & Analytics:** Real-time tracking of user interactions and platform usage, with AI-generated reports and insights for business intelligence.

## Feature Highlights

### AI Assistant & Virtual Concierge

- `/app/(main)/chatbot` renders a rich assistant experience that merges text chat with optional HeyGen avatar support (`components/chat`, `components/HeyGen`).
- Session continuity is maintained with local storage IDs and the backend `/api/chatbot` proxy, enabling persistent conversations across visits.
- Built-in rate limiting, quick suggestions, typing indicators, and avatar toggles keep the UX responsive and compliant with HeyGen usage limits.

### Guided Onboarding Journey

- `/app/(auth)/onboarding` hosts a four-step flow for personal details, expertise, collaboration goals, and privacy settings.
- Forms reuse composable inputs from `components/onboarding`, Zod schemas, and Zustand-powered wizards to safely stage data before submission.
- Successful completion sets a session flag consumed by `ProfileManagementContent` to display the welcome banner and unlock the full platform.

### Profile Management Workspace

- `/app/(main)/profile-management` surfaces a tabbed dashboard backed by `components/profile-management` and `lib/api/profile` endpoints.
- Members can edit personal info, employment history, education, skills, certifications, collaboration preferences, and privacy controls in one place.
- The view syncs data with the backend, showing optimistic loaders, error states, and completion cues so users understand their profile health.

### Member Discovery Directory

- `/app/(main)/profile/discover` provides a searchable, filterable directory of members with cards, sort controls, and saved filters (`components/profile/discover`).
- Users can mix keyword search with facets (industries, regions, availability) to surface relevant collaborators across APAC.

### Content Hub & Knowledge Library

- `/app/(main)/content-hub` aggregates events, news, reports, media, and courses via strongly typed schemas in `lib/schemas/content-hub`.
- The UI (`components/content-hub`) offers carousels, detail layouts, and pagination, powered by `lib/api/content` fetching from the REST backend.
- Editors can highlight featured stories, latest releases, and downloads, ensuring members always see fresh insights.

### Access Control & Collaboration Tools

- Auth routes (`/app/(auth)/login`, `/register`) support email/password and Google OAuth (`components/auth`) with email verification states enforced in `middleware.ts`.
- `AuthContext` monitors session cookies, while the middleware guards onboarding vs. verified flows and provides dev/test bypasses via `NEXT_PUBLIC_TESTING`.
- Additional dev utilities (`lib/api/dev`) expose verification token lookups to streamline QA and support teams.

## Architecture Overview

- **Framework:** Next.js 16 (App Router) with React 19 and TypeScript, styled with Tailwind CSS and Radix UI primitives.
- **State & Data:** Client state handled with Zustand stores and context providers; remote data fetched through `lib/api` modules that wrap the REST backend.
- **API Routes:** `app/api` hosts server-side proxies, including HeyGen access token management (`app/api/get-access-token`) and chatbot relay (`app/api/chatbot`).
- **Auth Flow:** Middleware (`middleware.ts`) protects routes via cookie tokens, while `components/auth` contains login, Google OAuth, and verification UIs backed by `lib/api/auth`.
- **Directory Guide:**
  - `app/` – Next.js routes, layouts, and page-level logic.
  - `components/` – Reusable UI, domain modules (content hub, authentication, HeyGen avatar).
  - `lib/` – API clients, schemas, utilities, and typed domain models.
  - `tests/` – Jest unit specs (`tests/unit`) and Playwright E2E journeys (`tests/e2e`).
  - `public/` – Static assets delivered by Next.js.
  - `middleware.ts` – Request gatekeeping, onboarding redirects, and test bypass handling.

## Environment Configuration

Add a `.env.local` (and `.env.test` if needed) at the project root before running the app. Never commit secrets. The frontend reads the following variables:

| Variable                                 | Required                     | Purpose / Where Used                                                                        | Notes                                                  |
| ---------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_LOCAL_BACKEND_API`          | Optional (dev)               | Overrides the default local backend URL in `lib/api/client.ts` when `NODE_ENV=development`. | Defaults to `http://localhost:3001` if unset.          |
| `NEXT_PUBLIC_BACKEND_API`                | Required (staging/prod, E2E) | REST API base URL for membership, profile, onboarding, and chatbot endpoints.               | Coordinate with the backend team for the correct host. |
| `NEXT_PUBLIC_PRODUCTION_API_URL`         | Optional                     | Explicit production override when `NODE_ENV` is neither `development` nor `production`.     | Use for preview builds if the default is unsuitable.   |
| `HEYGEN_API_KEY`                         | Required                     | Primary HeyGen streaming credentials consumed in `app/api/get-access-token`.                | Obtain from the HeyGen dashboard.                      |
| `HEYGEN_FALLBACK_API_KEY`                | Optional                     | Backup HeyGen key used when the primary is exhausted.                                       | Omit if you do not have a secondary key.               |
| `NEXT_PUBLIC_HEYGEN_BASE_API_URL`        | Required                     | HeyGen REST base (typically `https://api.heygen.com`).                                      | Shared by both primary and fallback requests.          |
| `NEXT_PUBLIC_CUSTOM_AVATAR_ID`           | Required                     | Default HeyGen avatar for the interactive agent.                                            | Found in HeyGen workspace.                             |
| `NEXT_PUBLIC_KNOWLEDGE_BASE_ID`          | Required                     | Knowledge base bound to the primary avatar.                                                 | Matches configured HeyGen KB.                          |
| `NEXT_PUBLIC_FALLBACK_CUSTOM_AVATAR_ID`  | Optional                     | Avatar used with the fallback HeyGen key.                                                   | Needed only if `HEYGEN_FALLBACK_API_KEY` is set.       |
| `NEXT_PUBLIC_FALLBACK_KNOWLEDGE_BASE_ID` | Optional                     | Fallback knowledge base ID.                                                                 | Pair with fallback avatar/key when available.          |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`           | Required                     | Google OAuth 2.0 client ID powering `components/auth/LoginForm`.                            | Create in Google Cloud Console (OAuth Web client).     |
| `NEXT_PUBLIC_TESTING`                    | Optional                     | When `true`, `middleware.ts` bypasses auth guards to enable Playwright journeys.            | Automatically set by `npm run test:e2e` scripts.       |

> Deployment manifests (`app.yaml`, `staging.yaml`) also expect the HeyGen keys so they can be injected securely in hosted environments. Never commit actual values.

Example `.env.local` skeleton:

```ini
NEXT_PUBLIC_LOCAL_BACKEND_API=http://localhost:3001
NEXT_PUBLIC_BACKEND_API=https://staging.your-backend.example
NEXT_PUBLIC_HEYGEN_BASE_API_URL=https://api.heygen.com
HEYGEN_API_KEY=sk-...
NEXT_PUBLIC_CUSTOM_AVATAR_ID=avatar_...
NEXT_PUBLIC_KNOWLEDGE_BASE_ID=kb_...
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

Coordinate with the backend/devops team for production values (`app.yaml`, `staging.yaml` include placeholders) and ensure secrets are stored in your deployment environment, not in Git.

## Backend & Data Requirements

- **Local development:** By default the frontend talks to `http://localhost:3001`. Override with `NEXT_PUBLIC_LOCAL_BACKEND_API` if your backend runs elsewhere.
- **REST surface area:** The UI expects a rich set of endpoints under `/api/auth`, `/api/profile`, `/api/onboarding`, `/api/reference-data`, `/api/content`, `/api/dev`, and `/api/chatbot`. Review the helpers in `lib/api/*.ts` for the full contract (status, payload structure, auth headers).
- **Authentication:** Protected routes rely on a bearer token stored in the `auth_token` cookie. Ensure your backend sets this cookie (HTTP only) when login succeeds and honours Google OAuth tokens posted to `/api/auth/google`.
- **Reference data:** Profile and onboarding flows request reference lists (skills, industries, regions, etc.). Seed the backend with representative data or expose static fixtures to avoid empty UI states.
- **Testing data:** Automated tests assume accounts and content can be created on the fly. If your backend enforces strict validation, provide seed credentials or disposable tenants for testing.
- **Chatbot proxy:** `app/api/chatbot` relays to `${NEXT_PUBLIC_BACKEND_API}/api/chatbot`. Expose matching GET/POST handlers that accept `session_id` and `message` fields.

## Development Team Contacts

For questions regarding specific areas of the project, feel free to reach out to the relevant team member:

- **Jamie Gary Harrison** - Product Manger / Product Owner
  - Email: jhar0038@student.monash.edu
  - GitHub: [@jamiegharrison24](https://github.com/jamiegharrison24)
- **Tharith Yeak** - Frontend Lead
  - Email: tyea0002@student.monash.edu
  - GitHub: [@TeriYeaki](https://github.com/TeriYeaki)
- **David Batonda** - Backend Lead / Quality Assurance Lead
  - Email: dbat0014@student.monash.edu
  - GitHub: [@dtonda8](https://github.com/dtonda8)
- **Mishal F A O A Alhaidar** - Scrum Master
  - Email: malh0009@student.monash.edu
  - GitHub: [@mishalalhaidar](https://github.com/mishalalhaidar)
- **Zilei Chen** - DevOps Engineer / System Architect
  - Email: zche0160@student.monash.edu
  - GitHub: [@ZileiChen](https://github.com/ZileiChen)

# Development Setup

This project uses a combination of tools to ensure code quality, consistency, and adherence to best practices. This setup includes:

- **Prettier:** For automatic code formatting.
- **ESLint:** For identifying and reporting on patterns in JavaScript/TypeScript code.
- **Tailwind CSS:** For utility-first styling (configured to use v3 for tool compatibility).
- **Husky & lint-staged:** For running checks automatically before Git commits.

## Getting Started

To get the development environment set up correctly after cloning the repository, follow these steps:

1.  **Prerequisites:** Ensure you have [Node.js](https://nodejs.org/) (which includes npm) and [Git](https://git-scm.com/) installed on your system.
2.  **Clone the Repository:**
    ```bash
    git clone https://github.com/APAC-IX/apac-ix.git
    cd apac-ix
    ```
3.  **Install Dependencies:** Run the npm install command. This will install all necessary packages from `package.json` and also automatically run the `prepare` script to activate Husky pre-commit hooks.
    ```bash
    npm install
    ```
4.  **Install VS Code Extensions (Manual Step):**
    - This project includes recommendations for essential VS Code extensions in the `.vscode/extensions.json` file.
    - When you open this project in VS Code, you should see a notification prompting you to install recommended extensions. Please click **Install**.
    - Alternatively, open the Extensions view (`Ctrl+Shift+X`) and install:
      - `dbaeumer.vscode-eslint` (ESLint integration)
      - `esbenp.prettier-vscode` (Prettier integration)
      - `bradlc.vscode-tailwindcss` (Tailwind CSS IntelliSense)

5.  **Running the project:**
    - **Development Mode**

      To run the project locally with hot-reloading, linting/type-checking feedback in the console, and using Next.js's Turbopack bundler for faster development:

      ```bash
      npm run dev
      ```

      This will start the development server, typically available at http://localhost:3000. Any changes you make to the code will automatically reload the application in your browser.

    - **Production Mode**
      To create an optimized production build of the application:

      ```bash
      npm run build
      ```

      This command performs the following steps:
      - Runs prettier --check . to ensure all code adheres to the defined formatting rules.
      - Runs next build, which:
      - Compiles the React/TypeScript code.
      - Optimizes assets (JavaScript, CSS, images).
      - Runs ESLint checks (as configured in .eslintrc.js).
      - Generates static pages and serverless functions.
      - Creates the production-ready .next folder.

      The build will fail if the Prettier check fails or if there are critical ESLint errors.

    - **Production Mode - Locally**

      After successfully creating a production build with npm run build, you can start a local server to serve the optimized application, simulating a production environment:

      ```bash
      npm run start
      ```

      This will serve the built application, typically available at http://localhost:3000. This is useful for testing the production build before deployment.

    - **Other Useful Scripts**

      **Linting**: To manually run ESLint checks across the project:

      ```bash
      npm run lint
      ```

      **Formatting**: To manually format all project files according to Prettier rules:

      ```bash
      npm run format
      ```

## Tool Breakdown

Here's a summary of the tools configured and their relevant files:

### Prettier (Code Formatting)

- **Purpose:** Automatically formats code to ensure a consistent style across the project. Includes Tailwind CSS class sorting.
- **Dependencies:** `prettier`, `eslint-config-prettier` (disables ESLint rules that conflict with Prettier), `prettier-plugin-tailwindcss` (sorts Tailwind classes).
- **Configuration:**
  - `.prettierrc.json`: Defines Prettier's formatting rules (e.g., quote style).
  - `.prettierignore`: Lists files and folders that Prettier should ignore.

### ESLint (Code Linting)

- **Purpose:** Analyzes code to find potential errors, enforce coding standards, and check for style issues. Configured for Next.js, TypeScript, Tailwind CSS, and Prettier compatibility.
- **Dependencies:** `eslint`, `eslint-config-next`, `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`, `eslint-plugin-tailwindcss`.
- **Configuration:**
  - `.eslintrc.js`: The main ESLint configuration file defining rules, plugins, extensions (Next.js, TypeScript, Tailwind, Prettier), overrides for TypeScript files, and global ignore patterns.
  - `.eslintignore`: Optional file for additional ESLint-specific ignore patterns.

### Tailwind CSS (Styling & Build)

- **Purpose:** Utility-first CSS framework. Configured with PostCSS for processing. (Note: Using v3 for compatibility with `eslint-plugin-tailwindcss`).
- **Dependencies:** `tailwindcss` (v3), `postcss`, `autoprefixer`.
- **Configuration:**
  - `tailwind.config.js` (or `.ts`): Configures Tailwind theme, content sources (important!), and plugins.
  - `postcss.config.mjs`: Configures PostCSS to use the Tailwind and Autoprefixer plugins.
  - `./app/globals.css` (or similar): Contains the `@tailwind` directives.

### Husky & lint-staged (Git Hooks)

- **Purpose:** Automates checks before commits. Husky manages Git hooks, and lint-staged runs commands on staged files.
- **Dependencies:** `husky`, `lint-staged`.
- **Configuration:**
  - `package.json` (`prepare` script): Automatically enables Husky after `npm install`.
  - `.husky/pre-commit`: The Git hook script managed by Husky. It's configured to run `npx lint-staged`.
  - `lint-staged.config.js`: Configures lint-staged to run `prettier --check` on all staged files, ensuring code formatting is correct before allowing a commit.

### VS Code Integration (Editor Setup)

- **Purpose:** Provides a smoother development experience within VS Code.
- **Dependencies:** None (Editor extensions).
- **Configuration:**
  - `.vscode/settings.json` (Optional, commit recommended): Sets project-specific editor settings, like making Prettier the default formatter and enabling format-on-save (if added).
  - `.vscode/extensions.json` (Commit recommended): Recommends specific VS Code extensions for the project (ESLint, Prettier, Tailwind IntelliSense).

## Usage

- **Formatting:** Files should be formatted automatically on save if you added `"editor.formatOnSave": true` to `.vscode/settings.json`. You can also manually format files or the whole project using `npm run format`.
- **Linting:** ESLint errors and warnings will appear directly in VS Code (thanks to the ESLint extension) and can also be checked manually by running `npm run lint`.
- **Committing:** When you run `git commit`, Husky will trigger lint-staged, which will run `prettier --check`. If any staged files have formatting errors, the commit will be blocked until they are fixed (usually by running `npm run format` and re-staging the files).

## Tests

- GitHub Actions executes lint, unit, and Playwright suites on every PR and `main` push.
- Run tests locally before raising a PR so CI remains green.

### Available scripts

- `npm run test` – composite command that runs unit tests followed by E2E in headless mode.
- `npm run test:unit` – Jest + React Testing Library with coverage (outputs to `coverage/`).
- `npm run test:unit:watch` – Watch mode for rapid iteration.
- `npm run test:e2e` – Playwright tests against a temporary dev server, headless by default.
- `npm run test:e2e:dev` – Starts the dev server with `NEXT_PUBLIC_TESTING=true`; usually invoked automatically by Playwright but useful for manual debugging.

### Unit tests (Jest)

- Use `npm run test:unit` for a fast feedback loop; combine with `--watch` when touching multiple files.
- Coverage assets are emitted to `coverage/index.html`; open the file in a browser to inspect statements, branches, and functions exercised.
- Jest is configured in `jest.config.js` with `jest.setup.js` enabling Testing Library matchers.

### End-to-end tests (Playwright)

- Install browsers once per machine: `npx playwright install --with-deps`.
- `npm run test:e2e` automatically launches the Next.js dev server on port 3000 via `npm run test:e2e:dev`, setting `NEXT_PUBLIC_TESTING=true` so middleware skips authentication guards.
- Results are written to `playwright-report/`; open `playwright-report/index.html` after a run for a visual report.
- For interactive debugging, run `npm run test:e2e -- --headed --debug` or reuse an existing dev server and execute `npx playwright test` in a separate terminal (ensure the testing flag is set).

## Deployment

Download [`local_deploy.yaml`](https://drive.google.com/drive/folders/1OHjbZ8fs1WP5f2Sldk6n5n9m-YVz28Xw?usp=drive_link) from our Google Drive: `FIT4002` > `dev` > `frontend` > `gcloud manual deploy`. This will help launch a staging environment (i.e. the only deployed environment we have as of 2/10/2025).
Ensure that all environment variables in the file are correctly set to production variables (cross check with existing `.env`) and `NODE_ENV` is set to `production` in the .env and .yaml file you intend to use. Do not commit `local_deploy.yaml` to this repo as it contains sensitive secrets.

- [Install gcloud](https://cloud.google.com/sdk/docs/install) if you haven't already
- [Init `gcloud`](https://cloud.google.com/sdk/docs/initializing), choose our project `apac-innovation-exchange-temp` and login into your student acc
- On the root directory of this repo, run `gcloud app deploy local_deploy.yaml`

### Existing deployment

- https://staging-dot-apac-innovation-exchange-temp.ts.r.appspot.com/
