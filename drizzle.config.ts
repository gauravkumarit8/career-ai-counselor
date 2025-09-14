import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

export default {
  schema: './src/server/db/schema.ts',
  out: './drizzle',
  // Change these two lines
  dialect: 'postgresql', // formerly "driver"
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
};