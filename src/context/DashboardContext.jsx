import { createContext, useContext, useState, useCallback } from 'react';

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const [issData, setIssData]         = useState(null);
  const [newsArticles, setNewsArticles] = useState([]);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [positions, setPositions]     = useState([]);
  const [astronauts, setAstronauts]   = useState({ count: 0, people: [] });
  const [newsFilter, setNewsFilter]   = useState('');
  const [newsSortBy, setNewsSortBy]   = useState('date');

  const updateISSData = useCallback((data) => setIssData(data), []);
  const updateNews    = useCallback((articles) => setNewsArticles(articles), []);
  const addSpeed      = useCallback((entry) =>
    setSpeedHistory((prev) => [...prev.slice(-29), entry]), []);
  const addPosition   = useCallback((pos) =>
    setPositions((prev) => [...prev.slice(-14), pos]), []);
  const updateAstronauts = useCallback((data) => setAstronauts(data), []);

  const filteredNews = newsArticles.filter((a) => {
    if (!newsFilter) return true;
    const f = newsFilter.toLowerCase();
    return (
      a.title?.toLowerCase().includes(f) ||
      a.source?.toLowerCase().includes(f) ||
      a.description?.toLowerCase().includes(f)
    );
  }).sort((a, b) => {
    if (newsSortBy === 'date') {
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    }
    return (a.source || '').localeCompare(b.source || '');
  });

  return (
    <DashboardContext.Provider
      value={{
        issData, updateISSData,
        newsArticles: filteredNews, rawArticles: newsArticles, updateNews,
        speedHistory, addSpeed,
        positions, addPosition,
        astronauts, updateAstronauts,
        newsFilter, setNewsFilter,
        newsSortBy, setNewsSortBy,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}
