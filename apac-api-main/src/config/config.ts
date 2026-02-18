const nodeEnv = process.env.NODE_ENV;

if (!nodeEnv) {
  throw new Error('NODE_ENV is not defined!');
}

// Ensure NODE_ENV is strictly "development", "production", or "test"
if (nodeEnv !== 'development' && nodeEnv !== 'production' && nodeEnv !== 'test') {
  throw new Error(`NODE_ENV must be "development", "production", or "test", got "${nodeEnv}"`);
}

export const FRONTEND_BASE_URL =
  nodeEnv === 'production'
    ? process.env.STAGING_FRONTEND_BASE_URL!
    : process.env.LOCAL_FRONTEND_BASE_URL!;

export const BACKEND_BASE_URL =
  nodeEnv === 'production'
    ? process.env.STAGING_BACKEND_BASE_URL!
    : process.env.LOCAL_BACKEND_BASE_URL!;
