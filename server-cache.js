import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CACHE_DIR = path.join(__dirname, 'cache');

// Ensure cache directory exists
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

// Get cache file path for a specific date
function getCacheFilePath(date) {
  return path.join(CACHE_DIR, `${date}.json`);
}

// Load cache for a specific date
function loadCacheEntry(date) {
  const cacheFile = getCacheFilePath(date);
  if (fs.existsSync(cacheFile)) {
    try {
      return JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
    } catch (e) {
      return null;
    }
  }
  return null;
}

// Save cache for a specific date
function saveCacheEntry(data) {
  const cacheFile = getCacheFilePath(data.date);
  fs.writeFileSync(cacheFile, JSON.stringify(data, null, 2));
}

export function cacheMiddleware() {
  return (req, res, next) => {
    // GET /api/cache/:date - Get cached data
    if (req.method === 'GET' && req.url.startsWith('/api/cache/')) {
      const cacheKey = req.url.replace('/api/cache/', '');
      const cached = loadCacheEntry(cacheKey);
      
      if (cached) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(cached));
        return;
      }
      
      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'Not cached' }));
      return;
    }

    // POST /api/cache - Save data to cache
    if (req.method === 'POST' && req.url === '/api/cache') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const data = JSON.parse(body);
          if (!data.date) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Missing date field' }));
            return;
          }
          saveCacheEntry(data);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true }));
        } catch (e) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Invalid data' }));
        }
      });
      return;
    }

    next();
  };
}

