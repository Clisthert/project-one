import { Kysely, PostgresDialect, PostgresPool } from 'kysely';
import { Pool } from 'pg';
import { DB } from './types';

export const createDb = (connectionString: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
  }) satisfies PostgresPool;

  return new Kysely<DB>({
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    dialect: new PostgresDialect({ pool }),
  });
};
