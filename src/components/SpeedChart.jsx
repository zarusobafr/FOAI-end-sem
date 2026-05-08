import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { Zap } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { useTheme } from '../context/ThemeContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-gray-900/95 px-3 py-2 text-xs shadow-xl backdrop-blur-sm">
      <p className="font-medium text-gray-300 mb-1">{label}</p>
      <p className="text-indigo-400 font-bold">
        {payload[0]?.value?.toLocaleString()} km/h
      </p>
    </div>
  );
};

export default function SpeedChart() {
  const { speedHistory } = useDashboard();
  const { theme }        = useTheme();
  const isDark           = theme === 'dark';

  const avg = speedHistory.length
    ? Math.round(speedHistory.reduce((s, e) => s + e.speed, 0) / speedHistory.length)
    : 0;

  const gridColor  = isDark ? '#1f2937' : '#e5e7eb';
  const textColor  = isDark ? '#6b7280' : '#9ca3af';
  const lineColor  = '#6366f1';
  const areaFill   = 'url(#speedGradient)';

  if (speedHistory.length === 0) {
    return (
      <div className="glass-card">
        <div className="mb-4 flex items-center gap-2">
          <Zap size={16} className="text-amber-400" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">ISS Speed Chart</h3>
        </div>
        <div className="flex h-48 items-center justify-center text-gray-400">
          <div className="text-center">
            <div className="text-3xl mb-2">📊</div>
            <p className="text-sm">Collecting speed data…</p>
            <p className="text-xs mt-1 opacity-60">Updates every 15 seconds</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20">
            <Zap size={16} className="text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">ISS Speed Chart</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Last {speedHistory.length} readings</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-indigo-400">
            {speedHistory[speedHistory.length - 1]?.speed?.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">km/h current</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={speedHistory} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <defs>
            <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}   />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 9, fill: textColor }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 9, fill: textColor }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          {avg > 0 && (
            <ReferenceLine
              y={avg}
              stroke="#f59e0b"
              strokeDasharray="4 2"
              label={{ value: `Avg`, fill: '#f59e0b', fontSize: 9, position: 'right' }}
            />
          )}
          <Line
            type="monotone"
            dataKey="speed"
            stroke={lineColor}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: lineColor, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
