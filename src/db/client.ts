import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

import * as schema from '#/db/schema';

const poolKey = Symbol.for('pamphlet.postgres-pool');

type GlobalWithPool = typeof globalThis & { [poolKey]?: Pool };

function getPool(connectionString: string) {
  const globalWithPool = globalThis as GlobalWithPool;
  if (!globalWithPool[poolKey]) {
    globalWithPool[poolKey] = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 10_000,
      allowExitOnIdle: true,
    });
  }
  return globalWithPool[poolKey];
}

export function getDb() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL must be configured before database access.');
  }

  return drizzle(getPool(connectionString), { schema });
}
