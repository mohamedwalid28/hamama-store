import { createClient, type Client } from '@libsql/client';
import dotenv from 'dotenv';

dotenv.config();

const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
const tursoToken = process.env.TURSO_AUTH_TOKEN?.trim();

const url = tursoUrl && tursoUrl.length > 0 ? tursoUrl : 'file:./hamama.db';

export const db: Client = createClient(
  tursoUrl && tursoToken
    ? { url, authToken: tursoToken }
    : { url }
);

export const isRemoteTurso = Boolean(tursoUrl && tursoToken);
