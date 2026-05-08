import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Newspaper } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { strColor } from '../utils/helpers';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-gray-900/95 px-3 py-2 text-xs shadow-xl backdrop-blur-sm">
      <p className="font-semibold text-white">{payload[0].name}</p>
      <p className="text-gray-300">{payload[0].value} article{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  );
};

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="600">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function NewsDistributionChart({ onSourceFilter }) {
  const { rawArticles } = useDashboard();

  // Group by source
  const sourceMap = {};
  rawArticles.forEach((a) => {
    const src = a.source || 'Unknown';
    sourceMap[src] = (sourceMap[src] || 0) + 1;
  });

  const data = Object.entries(sourceMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name, value, color: strColor(name) }));

  if (data.length === 0) {
    return (
      <div className="glass-card">
        <div className="mb-4 flex items-center gap-2">
          <Newspaper size={16} className="text-rose-400" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">News Distribution</h3>
        </div>
        <div className="flex h-48 items-center justify-center text-gray-400">
          <div className="text-center">
            <div className="text-3xl mb-2">📰</div>
            <p className="text-sm">Loading news data…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/20">
          <Newspaper size={16} className="text-rose-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">News Distribution</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">Click a slice to filter</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={85}
            paddingAngle={2}
            dataKey="value"
            labelLine={false}
            label={renderCustomLabel}
            onClick={(entry) => onSourceFilter?.(entry.name)}
            style={{ cursor: 'pointer' }}
          >
            {data.map((entry, i) => (
              <Cell
                key={entry.name}
                fill={entry.color}
                stroke="transparent"
                className="transition-opacity hover:opacity-80"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span className="text-xs text-gray-600 dark:text-gray-400">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
