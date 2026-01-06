import axios from 'axios';
import { SELECTORS } from './constants';

async function findWaybackUrl(domain, date) {
    const apiUrl = `/api/wayback/available?url=${domain}&timestamp=${date}`;
    
    try {
        const response = await axios.get(apiUrl, { timeout: 30000 });
        const data = response.data;
        
        if (data.archived_snapshots?.closest?.available && data.archived_snapshots.closest.status === '200') {
            let url = data.archived_snapshots.closest.url;
            if (url.startsWith('http://')) {
                url = url.replace('http://', 'https://');
            }
            // Replace archive.org domain with proxy path for wayback URLs
            if (url.includes('web.archive.org')) {
                url = url.replace('https://web.archive.org', '');
            }
            return url;
        }
    } catch (error) {
        console.debug('Error finding wayback URL:', error);
    }
    return null;
}

async function extractHeader(waybackUrl, selectorList) {
    try {
        // waybackUrl is already proxied (starts with /web)
        const response = await axios.get(waybackUrl, { timeout: 30000 });
        const parser = new DOMParser();
        const doc = parser.parseFromString(response.data, 'text/html');

        for (const selector of selectorList) {
            const element = doc.querySelector(selector);
            if (element) {
                return element.textContent.trim();
            }
        }
        return null;
    } catch (error) {
        console.debug('Error extracting header:', error);
        return null;
    }
}

async function scrapeHeader(domain, date) {
    const waybackUrl = await findWaybackUrl(domain, date);
    if (!waybackUrl) {
        return [null, null];
    }
    
    const selectorList = SELECTORS[domain] || ['h1, .headline'];
    const header = await extractHeader(waybackUrl, selectorList);
    return [waybackUrl, header];
}

export async function scrape(date) {
    const items = [];
    
    for (const domain of Object.keys(SELECTORS)) {
        const [url, header] = await scrapeHeader(domain, date);
        if (url && header) {
            items.push({ domain, url, header });
        } else {
          return null;
        }
    }
    
    return {
        date: date,
        items,
    };
}