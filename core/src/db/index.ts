import 'dotenv/config';
import { defineRelations } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres';
import { usersTable } from './schema.ts';

const relations = defineRelations({ usersTable });
export const db = drizzle(process.env.DATABASE_URL!, { relations });
