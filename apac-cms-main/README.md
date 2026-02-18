# APAC CMS (AdminJS + Express + PostgreSQL)

A **separate** AdminJS dashboard for the APAC-IX/APAC-API backend. *Part of the APAC Innovation Exchange portfolio snapshot (degree client project).*  
This app connects **directly to the same PostgreSQL database** and **auto-generates** CRUD UI from the schema (no changes to the API repo required).

## Tech stack

- Node.js (ESM)
- Express 4
- AdminJS v7
- `@adminjs/sql` (PostgreSQL introspection)
- dotenv
- nodemon (dev only)

---
## 1. Prerequisites

- Node.js 18+ (works with Node 22 as well)
- PostgreSQL accessible locally or remotely
- **Database must be created as per the instructions in the [`apac-api`](../apac-api) repository.**  
  This includes:
  - Creating the database
  - Running Prisma migrations
  Without this step, AdminJS will connect but have no schema/tables to display.
- DB user with `SELECT/INSERT/UPDATE/DELETE` on the target schema

## 2. Install

```bash
npm install


## 3. Configure environment

Create a `.env` file in the project root:

```env
# Point this to the SAME DB your API uses
DATABASE_URL=postgresql://USER:PASS@localhost:5432/DBNAME
PORT=3000
DB_SCHEMA=public
