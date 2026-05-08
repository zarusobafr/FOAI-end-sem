import React, { useState } from 'react';
import { ExternalLink, Calendar, User, AlertCircle, RefreshCw, Search, X } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { formatDate, truncate } from '../utils/helpers';

// ─── Skeleton loader card ─────────────────────────────────────────────────────
function Skeleton() {
  return (
    <div className="glass-card animate-pulse space-y-3">
      <div className="h-40 rounded-xl bg-gray-200 dark:bg-gray-700" />
      <div className="space-y-2">
        <div className="h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-4 w-4/5 rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-3 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
      </div>
    </div>
  );
}

// ─── Individual article card ──────────────────────────────────────────────────
function ArticleCard({ article }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="glass-card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10">
      {/* Thumbnail */}
      <div className="relative mb-3 h-40 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        {article.urlToImage && !imgError ? (
          <img
            src={article.urlToImage}
            alt={article.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <span className="text-5xl opacity-20">📰</span>
        )}
        {/* Source badge */}
        <span className="absolute left-2 top-2 max-w-[120px] truncate rounded-full bg-gray-900/80 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
          {article.source}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 transition-colors group-hover:text-indigo-500 dark:text-white dark:group-hover:text-indigo-400">
          {article.title}
        </h3>

        {article.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            {truncate(article.description, 140)}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-2">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            {article.author && (
              <span className="flex max-w-[100px] items-center gap-1 truncate">
                <User size={10} />
                {truncate(article.author, 16)}
              </span>
            )}
            {article.publishedAt && (
              <span className="flex items-center gap-1">
                <Calendar size={10} />
                {formatDate(article.publishedAt)}
              </span>
            )}
          </div>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            id={`article-link-${article.id}`}
            aria-label={`Read more: ${article.title}`}
            className="flex items-center gap-1 rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-400 transition-all hover:bg-indigo-500 hover:text-white"
          >
            Read <ExternalLink size={10} />
          </a>
        </div>
      </div>
    </article>
  );
}

// ─── Main News Dashboard ──────────────────────────────────────────────────────
export default function NewsDashboard({ loading, error, onRefresh, newsSource }) {
  const { newsArticles, newsFilter, setNewsFilter, newsSortBy, setNewsSortBy } = useDashboard();

  return (
    <section className="space-y-4" id="news-section">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
            📰 Latest News
            {newsSource && (
              <span className="text-xs font-normal text-gray-400 dark:text-gray-500">
                via {newsSource}
              </span>
            )}
          </h2>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {newsArticles.length} articles · cached 15 min
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Sort selector */}
          <select
            id="news-sort-select"
            value={newsSortBy}
            onChange={(e) => setNewsSortBy(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-700 backdrop-blur-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-gray-300"
          >
            <option value="date">Sort: Latest</option>
            <option value="source">Sort: Source</option>
          </select>

          {/* Refresh */}
          <button
            id="news-refresh-btn"
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:bg-indigo-500 hover:text-white disabled:opacity-50 dark:text-gray-400"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          id="news-search-input"
          type="text"
          placeholder="Search articles by title, source, or description…"
          value={newsFilter}
          onChange={(e) => setNewsFilter(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-9 pr-9 text-sm text-gray-700 placeholder-gray-400 backdrop-blur-sm transition-all focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-gray-300"
        />
        {newsFilter && (
          <button
            onClick={() => setNewsFilter('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Error banner */}
      {error && !loading && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <AlertCircle size={16} className="flex-shrink-0" />
          <span>{error}</span>
          <button onClick={onRefresh} className="ml-auto underline hover:no-underline">
            Retry
          </button>
        </div>
      )}

      {/* Article grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} />)
          : newsArticles.map((article) => (
              <ArticleCard key={article.id || article.url} article={article} />
            ))}
      </div>

      {/* Empty state */}
      {!loading && newsArticles.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="mb-3 text-5xl">🔍</span>
          <p className="text-gray-500 dark:text-gray-400">No articles match your search</p>
          <button
            onClick={() => setNewsFilter('')}
            className="mt-2 text-sm text-indigo-400 hover:underline"
          >
            Clear search
          </button>
        </div>
      )}
    </section>
  );
}
