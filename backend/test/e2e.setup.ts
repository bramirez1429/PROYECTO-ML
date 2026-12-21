// Each E2E suite uses its own in-memory database, never the local application database.
process.env.DATABASE_PATH = ':memory:';
