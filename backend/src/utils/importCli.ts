import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { initSchema } from '../db/schema.js';
import { importProductsFromCsv } from './csvImport.js';

dotenv.config();

async function main() {
  const fileArg = process.argv[2];
  if (!fileArg) {
    console.error('Usage: npm run import-csv -- <path-to-utf8-csv>');
    process.exit(1);
  }
  const fullPath = path.resolve(fileArg);
  if (!fs.existsSync(fullPath)) {
    console.error(`File not found: ${fullPath}`);
    process.exit(1);
  }
  await initSchema();
  const csvText = fs.readFileSync(fullPath, 'utf-8');
  const res = await importProductsFromCsv(csvText);
  console.log('Import Result:', JSON.stringify(res, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
