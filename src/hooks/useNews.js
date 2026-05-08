import { useState, useCallback, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { fetchNews } from '../services/newsService';
import { ls } from '../utils/helpers';
import { STORAGE_KEYS, NEWS_CACHE_DURATION_MS } from '../constants';
import { useDashboard } from '../context/DashboardContext';

export function useNews() {
  const { updateNews } = useDashboard();
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [newsSource, setNewsSource] = useState('');
  const fetchingRef = useRef(false);

  const loadNews = useCallback(async (query = '', force = false) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;

    // Check cache
    if (!force && !query) {
      const cached   = ls.get(STORAGE_KEYS.NEWS_CACHE);
      const cachedTs = ls.get(STORAGE_KEYS.NEWS_TIMESTAMP, 0);
      if (cached && Date.now() - cachedTs < NEWS_CACHE_DURATION_MS) {
        updateNews(cached);
        setLoading(false);
        fetchingRef.current = false;
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const apiKey = import.meta.env.VITE_NEWS_API_KEY || '';
      const { articles, source } = await fetchNews(query, apiKey);

      if (articles.length === 0) throw new Error('No articles returned');

      updateNews(articles);
      setNewsSource(source);

      if (!query) {
        ls.set(STORAGE_KEYS.NEWS_CACHE, articles);
        ls.set(STORAGE_KEYS.NEWS_TIMESTAMP, Date.now());
      }
    } catch (err) {
      console.error('News fetch error:', err);
      setError(err.message || 'Failed to fetch news');

      // Try loading from cache on error
      const cached = ls.get(STORAGE_KEYS.NEWS_CACHE);
      if (cached) {
        updateNews(cached);
        toast.error('Using cached news — refresh to retry', { icon: '📰' });
      }
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [updateNews]);

  const refresh = useCallback(() => {
    loadNews('', true);
    toast.success('News refreshed!', { icon: '📰' });
  }, [loadNews]);

  return { loading, error, loadNews, refresh, newsSource };
}
