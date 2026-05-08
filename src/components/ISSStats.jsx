import { RefreshCw, MapPin, Zap, Navigation, Users, Globe, Clock } from 'lucide-react';

function StatCard({ icon: Icon, label, value, sub, color = 'indigo' }) {
  const colors = {
    indigo: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20 text-indigo-400',
    green:  'from-green-500/20 to-green-600/5 border-green-500/20 text-green-400',
    amber:  'from-amber-500/20 to-amber-600/5 border-amber-500/20 text-amber-400',
    blue:   'from-blue-500/20 to-blue-600/5 border-blue-500/20 text-blue-400',
    purple: 'from-purple-500/20 to-purple-600/5 border-purple-500/20 text-purple-400',
    rose:   'from-rose-500/20 to-rose-600/5 border-rose-500/20 text-rose-400',
  };
  return (
    <div className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 transition-transform hover:-translate-y-1 hover:shadow-lg ${colors[color]}`}>
      <div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-current/10`}>
        <Icon size={18} className="opacity-90" />
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value ?? '—'}</p>
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
      {sub && <p className="mt-1 text-xs text-gray-400 dark:text-gray-500 truncate">{sub}</p>}
    </div>
  );
}

export default function ISSStats({ issData, loading, onRefresh }) {
  if (loading && !issData) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          <Navigation size={14} />
          ISS Live Stats
        </h2>
        <button
          id="iss-refresh-btn"
          onClick={onRefresh}
          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:bg-primary-600 hover:text-white dark:text-gray-400"
        >
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          icon={MapPin}
          label="Latitude"
          value={issData?.lat != null ? `${issData.lat.toFixed(2)}°` : '…'}
          color="indigo"
        />
        <StatCard
          icon={Globe}
          label="Longitude"
          value={issData?.lon != null ? `${issData.lon.toFixed(2)}°` : '…'}
          color="blue"
        />
        <StatCard
          icon={Navigation}
          label="Altitude"
          value={issData?.altitude ? `${Math.round(issData.altitude)} km` : '~408 km'}
          color="purple"
        />
        <StatCard
          icon={Zap}
          label="Speed"
          value={issData?.speed ? `${issData.speed.toLocaleString()} km/h` : '…'}
          color="amber"
        />
        <StatCard
          icon={MapPin}
          label="Location"
          value={issData?.location ? issData.location.slice(0, 14) : '…'}
          sub={issData?.location}
          color="green"
        />
        <StatCard
          icon={Clock}
          label="Positions"
          value={issData?.positionCount ?? 0}
          sub="tracked"
          color="rose"
        />
      </div>
    </div>
  );
}
