import { Users, Star } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

function AstronautAvatar({ name }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const colors = [
    'bg-indigo-500', 'bg-purple-500', 'bg-blue-500',
    'bg-teal-500',   'bg-rose-500',   'bg-amber-500',
  ];
  const color = colors[name.charCodeAt(0) % colors.length];

  return (
    <div className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/5">
      <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${color}`}>
        {initials}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">{name}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
          <Star size={10} className="text-amber-400 fill-amber-400" />
          ISS Crew
        </p>
      </div>
    </div>
  );
}

export default function PeopleInSpace() {
  const { astronauts } = useDashboard();

  return (
    <div className="glass-card h-full">
      <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/20">
          <Users size={16} className="text-purple-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">People in Space</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {astronauts.count} astronaut{astronauts.count !== 1 ? 's' : ''} currently aboard
          </p>
        </div>
      </div>

      <div className="space-y-0.5 overflow-y-auto max-h-[280px] pr-1 custom-scroll">
        {astronauts.people.length > 0 ? (
          astronauts.people.map((person, i) => (
            <AstronautAvatar key={i} name={person.name} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <span className="text-4xl mb-2">👨‍🚀</span>
            <p className="text-sm text-gray-500 dark:text-gray-400">Loading crew data…</p>
          </div>
        )}
      </div>
    </div>
  );
}
