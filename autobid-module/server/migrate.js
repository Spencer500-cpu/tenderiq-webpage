import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { query } from './db.js';

const schemaPath = fileURLToPath(new URL('./schema.sql', import.meta.url));
const schema = await readFile(schemaPath, 'utf8');
await query(schema);
console.log('Tender IQ AutoBid schema applied.');
process.exit(0);
