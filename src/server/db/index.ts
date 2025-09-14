import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// Create a connection pool to the database
const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

// Initialize Drizzle with the connection pool and schema
export const db = drizzle(pool, { schema });