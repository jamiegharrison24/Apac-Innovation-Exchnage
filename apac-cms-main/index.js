import express from 'express';
import AdminJS from 'adminjs';
import AdminJSExpress from '@adminjs/express';
import Adapter, { Database, Resource } from '@adminjs/sql';
import dotenv from 'dotenv';

dotenv.config(); // loads DATABASE_URL from .env

// Register the SQL database adapter
AdminJS.registerAdapter({ Database, Resource });

const start = async () => {
  const app = express();

  // Preflight validation for DATABASE_URL
  if (!process.env.DATABASE_URL || /YOUR_PASSWORD/i.test(process.env.DATABASE_URL)) {
    console.error(
      'DATABASE_URL is missing or still contains YOUR_PASSWORD. Update .env, e.g.\n' +
        'DATABASE_URL=postgresql://postgres:<your_password>@localhost:5432/postgres'
    );
    process.exit(1);
  }

  // Initialize AdminJS SQL Adapter for Postgres
  const db = await new Adapter('postgresql', {
    connectionString: process.env.DATABASE_URL,
    database: 'postgres',
    schema: 'public',
  }).init();

  // Set up AdminJS with all tables as resources
  const admin = new AdminJS({
    databases: [db],
    rootPath: '/admin',
  });

  const adminRouter = AdminJSExpress.buildRouter(admin);
  app.use(admin.options.rootPath, adminRouter);

  // In development, watch for AdminJS frontend changes
  if (process.env.NODE_ENV !== 'production') {
    admin.watch();
  }

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`AdminJS running at http://localhost:${PORT}${admin.options.rootPath}`);
  });
};

start().catch((err) => {
  console.error('Failed to start AdminJS:', err);
});
