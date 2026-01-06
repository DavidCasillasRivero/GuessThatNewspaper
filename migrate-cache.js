import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OLD_CACHE_FILE = path.join(__dirname, 'cache', 'scrape.json');
const CACHE_DIR = path.join(__dirname, 'cache');

function migrateCache() {
  if (!fs.existsSync(OLD_CACHE_FILE)) {
    console.debug('No old cache file found');
    return;
  }

  try {
    const oldCache = JSON.parse(fs.readFileSync(OLD_CACHE_FILE, 'utf8'));
    let migrated = 0;

    for (const [date, data] of Object.entries(oldCache)) {
      const newFile = path.join(CACHE_DIR, `${date}.json`);
      fs.writeFileSync(newFile, JSON.stringify(data, null, 2));
      migrated++;
    }

    console.debug(`Migrated ${migrated} cache entries`);
    
    // Optionally backup old file
    const backupFile = path.join(CACHE_DIR, 'scrape.json.backup');
    fs.copyFileSync(OLD_CACHE_FILE, backupFile);
    console.debug(`Backed up old cache to ${backupFile}`);
  } catch (e) {
    console.debug('Migration error:', e);
  }
}

migrateCache();

