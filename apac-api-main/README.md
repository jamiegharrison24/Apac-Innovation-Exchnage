## APAC IX API
APIs utilised for the APAC IX application. This code is part of a portfolio snapshot of the APAC Innovation Exchange project (real-world client work during a Software Engineering degree).

### Technologies
- **Runtime:** Node.js (v14+)
- **Framework:** Express 5, TypeScript
- **Database:** PostgreSQL with Prisma (ORM, migrations, seeding)
- **Auth:** JWT, bcrypt, Google OAuth (`google-auth-library`), email verification (nodemailer)
- **AI chatbot:** Google Gemini (`@google/generative-ai`, model `gemini-2.0-flash-lite`) for skill-matching and contextual replies; chat history stored in DB
- **Storage:** Google Cloud Storage (e.g. media uploads)
- **Validation:** Zod
- **Testing:** Jest, Supertest; Postman collections for manual API testing
- **Deployment:** Google Cloud App Engine (`gcloud app deploy`)

### API Interface
Backend API Interface ([Link](https://docs.google.com/document/d/1dIXwZ64uMxx6B0z9GDKdKnA5Mc5CAMBSlfRqi5TS5fI/edit?usp=drive_link) if you have GDrive access, otherwise search for the Backend API Interface document)

## Prerequisites
- [Node.js](https://nodejs.org/) v14 or later<br>
- [Prettier](https://prettier.io/) VSCode extension (to keep styling consistent across all files)

## Local Setup
1. **Installing dependencies**<br>  
Run `npm install`<br>  
2. **Setup the `.env`**<br>  
- Setup a `.env` file using `env.template`. Setup corresponding services services and check template for helper documentation
- Or, download from our Google Drive: `FIT4002` > `dev` > `backend` > `local`, [link](https://drive.google.com/drive/u/0/folders/1iwGk8WE9rBL5l2PJe-LF1d4E2JcGVmV6)

3. **Setup the postgres**<br>  
- Database setup: Ensure you have a local instance of postgres running, guide for [MacOS, Windows & Linux](https://www.prisma.io/dataguide/postgresql/setting-up-a-local-postgresql-database)  
- `DATABASE_URL` field in `.env` should be set to local postgres instance when testing locally
4. **Setup the Prisma**<br>  
```bash
npm run generate
npm run migrate
```

5. **Start the development server**<br>  
`npm run dev`<br>  
By default, the port chosen should be 3000, thus to access any API calls use<br>
`http://localhost:3000`<br>

5. **Add Dummy Data**<br>  
- `npm run seed` to add dummy data to the database at `DATABASE_URL` 


## Deployment
In the event that auto-deployment doesn't work, you can manually deploy using `gcloud`. We'll need a `*.yaml` file with a list of environment variables and type of app engine. Same steps as local setup but with some variation:

2. **Setup the environment**<br>  
- Setup a `local_deploy.yaml` file using `local_deploy.yaml.template`. Setup corresponding services services and check template for helper documentation (similar to .env)

- For both `.env` and `local_deploy.yaml` Ensure that all `DATABASE_URL` is set to the actual deployed database (e.g. in GCP) and `NODE_ENV` is set to `production` . Do not commit `local_deploy.yaml` nor `.env` to the repo as it contains sensitive secrets.

- Or, Download [`local_deploy.yaml`](https://drive.google.com/drive/folders/1hWMeUELHKLnw4ws4jPC3N7tI-kOapbOw?usp=drive_link) from our Google Drive: `FIT4002` > `dev` > `backend` > `gcloud manual deploy


4. **Setup the Prisma**<br>  
(see Database migrations below)


6. Deploy to using `gcloud`
- [Install gcloud](https://cloud.google.com/sdk/docs/install) if you haven't already
- [Init `gcloud`](https://cloud.google.com/sdk/docs/initializing), choose your project (e.g. `apac-innovation-exchange-temp` for FIT4002 team) and login
- On the root directory of this repo, run `gcloud app deploy local_deploy.yaml` 

### Existing deployment
- https://api-staging-dot-apac-innovation-exchange-temp.ts.r.appspot.com

## Testing
```bash
npm run generate
npm run migrate
npm run test
```
After running the test, you can view the result on your terminal or open `coverage/lcov-report/index.html` on you browser.
See the `tests/README` for more info on manual API testing with postman

## Database migrations
- **NOTE**: Be careful when connecting to the database, all npx prisma (including the ones during testing) would affect the actual database if your are connected via the following method
Database migrations are required whenever we deploy (manually or automatically) a new version that requires a change in the database. This set of instructions is referenced by the manual deployment instructions above.
1. Login with gcloud to our project account using `gcloud auth application-default login` ([gcloud installation](https://cloud.google.com/sdk/docs/install))
2. Ensure your role for your email in IAM is either "Cloud SQL Admin" or "Cloud SQL Client"
3. Set the project id to our current project: `gcloud config set project <project-id>` (e.g. `gcloud config set project apac-innovation-exchange-temp`)
4. List current instances with `gcloud sql instances list` and ensure you can see our database: (e.g. name = `apac-ix-postgres-db`)
5. Download Auth Proxy, [instructions](https://cloud.google.com/sql/docs/mysql/sql-proxy#install)
6. Connect to our database locally with the format `./cloud-sql-proxy project:region:instance`, (e.g. `./cloud-sql-proxy --port 5432 apac-innovation-exchange-temp:australia-southeast2:apac-ix-postgres-db`)
7. Update the `DATABASE_URL` in the `.env` file to be set to the `LOCAL_TO_PROD_DATABASE_URL` value
8. In a new terminal, run `npm run generate`
9. Run `npm run migrate`
