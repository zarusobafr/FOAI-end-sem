import axios from 'axios';
import { GUARDIAN_BASE_URL, NEWS_MIN_ARTICLES } from '../constants';

// ─── The Guardian (free, no CORS issues) ──────────────────────────────────────
async function fetchFromGuardian(query = 'technology') {
  const params = {
    q:            query || 'world',
    'api-key':    'test', // Guardian test key — works for development
    'show-fields': 'thumbnail,trailText,byline,publication',
    'page-size':  20,
    'order-by':   'newest',
  };
  const { data } = await axios.get(GUARDIAN_BASE_URL, { params, timeout: 10000 });
  const results = data?.response?.results || [];
  return results.map((item) => ({
    id:          item.id,
    title:       item.webTitle,
    description: item.fields?.trailText || '',
    url:         item.webUrl,
    urlToImage:  item.fields?.thumbnail || null,
    source:      item.sectionName || 'The Guardian',
    author:      item.fields?.byline || 'The Guardian',
    publishedAt: item.webPublicationDate,
  }));
}

// ─── GNews API ────────────────────────────────────────────────────────────────
async function fetchFromGNews(query = 'technology', apiKey) {
  if (!apiKey || apiKey === 'your_newsapi_key_here') throw new Error('No GNews key');
  const params = {
    q:        query || 'world news',
    lang:     'en',
    country:  'us',
    max:      20,
    token:    apiKey,
    sortby:   'publishedAt',
  };
  const { data } = await axios.get('https://gnews.io/api/v4/search', { params, timeout: 10000 });
  return (data.articles || []).map((a) => ({
    id:          a.url,
    title:       a.title,
    description: a.description || '',
    url:         a.url,
    urlToImage:  a.image || null,
    source:      a.source?.name || 'GNews',
    author:      a.source?.name || '',
    publishedAt: a.publishedAt,
  }));
}

// ─── Currents API (free, no CORS) ─────────────────────────────────────────────
async function fetchFromCurrentsAPI(query = '') {
  const params = {
    language: 'en',
    keywords: query || 'technology science world',
    apiKey:   'free', // Currents free tier
  };
  try {
    const { data } = await axios.get('https://api.currentsapi.services/v1/search', {
      params: { ...params, apiKey: '' },
      timeout: 8000,
    });
    return (data.news || []).map((a) => ({
      id:          a.id,
      title:       a.title,
      description: a.description || '',
      url:         a.url,
      urlToImage:  a.image || null,
      source:      a.author || 'Currents',
      author:      a.author || '',
      publishedAt: a.published,
    }));
  } catch {
    return [];
  }
}

// ─── HackerNews (fallback, always works) ─────────────────────────────────────
async function fetchFromHackerNews(query = '') {
  // Use Algolia's HN search API — no key required, no CORS
  const url = `https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=25${query ? `&query=${encodeURIComponent(query)}` : ''}`;
  const { data } = await axios.get(url, { timeout: 10000 });
  const hits = data.hits || [];
  // Fetch OG images where possible via a metadata proxy
  return hits
    .filter((h) => h.title && h.url)
    .map((h) => ({
      id:          h.objectID,
      title:       h.title,
      description: h.story_text ? h.story_text.replace(/<[^>]+>/g, '').slice(0, 200) : `${h.points || 0} points · ${h.num_comments || 0} comments`,
      url:         h.url,
      urlToImage:  `https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(h.url || 'https://news.ycombinator.com').hostname)}&sz=128`,
      source:      h.url ? new URL(h.url).hostname.replace('www.', '') : 'HackerNews',
      author:      h.author || 'HackerNews',
      publishedAt: h.created_at,
    }));
}

// ─── Main export ──────────────────────────────────────────────────────────────
/**
 * Fetch news with cascading fallbacks:
 * 1. GNews (if API key provided)
 * 2. The Guardian (free test key)
 * 3. HackerNews Algolia (no key, no CORS)
 */
export async function fetchNews(query = '', apiKey = '') {
  // Try GNews first if key provided
  if (apiKey && apiKey !== 'your_newsapi_key_here') {
    try {
      const articles = await fetchFromGNews(query, apiKey);
      if (articles.length >= NEWS_MIN_ARTICLES) return { articles, source: 'GNews' };
    } catch {
      console.warn('GNews failed, trying fallback…');
    }
  }

  // Try Guardian
  try {
    const articles = await fetchFromGuardian(query || 'technology');
    if (articles.length >= NEWS_MIN_ARTICLES) return { articles, source: 'The Guardian' };
  } catch {
    console.warn('Guardian failed, trying HN…');
  }

  // Final fallback: HackerNews
  const articles = await fetchFromHackerNews(query);
  return { articles, source: 'HackerNews' };
}
