import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardProvider, useDashboard } from './context/DashboardContext';
import { useISS } from './hooks/useISS';
import { useNews } from './hooks/useNews';
import Header from './components/Header';
import ISSStats from './components/ISSStats';
import ISSMap from './components/ISSMap';
import PeopleInSpace from './components/PeopleInSpace';
import SpeedChart from './components/SpeedChart';
import NewsDistributionChart from './components/NewsDistributionChart';
import NewsDashboard from './components/NewsDashboard';
import ChatBot from './components/ChatBot';

// ─── Inner app that uses context ─────────────────────────────────────────────
function DashboardApp() {
  const { issData, setNewsFilter } = useDashboard();
  const { loading: issLoading, error: issError, manualRefresh } = useISS();
  const { loading: newsLoading, error: newsError, loadNews, refresh: refreshNews, newsSource } = useNews();

  // Load news on mount
  useEffect(() => {
    loadNews();
  }, []); // eslint-disable-line

  const handleSourceFilter = (source) => {
    setNewsFilter(source);
    // Scroll to news section
    document.getElementById('news-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 transition-colors dark:bg-[#0a0a14] dark:text-white">
      <Header lastUpdated={issData?.lastUpdated} />

      <main className="mx-auto max-w-screen-2xl space-y-6 px-4 py-6 sm:px-6">

        {/* ISS Stats Row */}
        <ISSStats issData={issData} loading={issLoading} onRefresh={manualRefresh} />

        {/* ISS Error */}
        {issError && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400 flex items-center gap-3">
            <span>⚠️ {issError}</span>
            <button onClick={manualRefresh} className="ml-auto underline">Retry</button>
          </div>
        )}

        {/* Map + People grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 h-[420px] rounded-2xl overflow-hidden border border-white/10 shadow-xl">
            <ISSMap issData={issData} />
          </div>
          <div className="h-[420px]">
            <PeopleInSpace />
          </div>
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SpeedChart />
          <NewsDistributionChart onSourceFilter={handleSourceFilter} />
        </div>

        {/* Divider */}
        <div className="border-t border-white/10" />

        {/* News Dashboard */}
        <NewsDashboard
          loading={newsLoading}
          error={newsError}
          onRefresh={refreshNews}
          newsSource={newsSource}
        />

        {/* Bottom padding for FAB */}
        <div className="h-16" />
      </main>

      {/* AI Chatbot FAB */}
      <ChatBot />

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'dark:bg-gray-800 dark:text-white text-sm',
          duration: 3000,
          style: {
            background: 'var(--toast-bg)',
            color: 'var(--toast-color)',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.1)',
          },
        }}
      />
    </div>
  );
}

// ─── Root with Providers ──────────────────────────────────────────────────────
export default function App() {
  return (
    <ThemeProvider>
      <DashboardProvider>
        <DashboardApp />
      </DashboardProvider>
    </ThemeProvider>
  );
}
