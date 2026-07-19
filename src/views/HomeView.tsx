import { useState } from 'react';
import { Memory } from '../db/database';
import { MemoryCard } from '../components/shared/MemoryCard';
import {
  ChevronRight, Flame, Clock, CheckCircle2, AlertTriangle,
  Star, Pin, Layers
} from 'lucide-react';
import { format } from 'date-fns';

interface Props {
  memories: Memory[];
  todayMemories: Memory[];
  overdueMemories: Memory[];
  pinnedMemories: Memory[];
  favoriteMemories: Memory[];
  completedMemories: Memory[];
  userName: string;
  onToggleComplete: (m: Memory) => void;
  onTogglePin: (m: Memory) => void;
  onToggleFavorite: (m: Memory) => void;
  onArchive: (m: Memory) => void;
  onDelete: (id: number) => void;
  onEdit: (m: Memory) => void;
  onAddNew: () => void;
}

function getGreeting(name: string): string {
  const h = new Date().getHours();
  if (h < 12) return `Good Morning, ${name} 🌅`;
  if (h < 17) return `Good Afternoon, ${name} ☀️`;
  if (h < 20) return `Good Evening, ${name} 🌆`;
  return `Good Night, ${name} 🌙`;
}

export function HomeView({
  memories, todayMemories, overdueMemories, pinnedMemories, favoriteMemories,
  completedMemories, userName, onToggleComplete, onTogglePin, onToggleFavorite,
  onArchive, onDelete, onEdit, onAddNew
}: Props) {
  const [activeSection, setActiveSection] = useState<'today' | 'pinned' | 'overdue' | 'favorites' | 'all'>('today');

  const totalMemories = memories.length;
  const completedToday = memories.filter(m => {
    if (!m.completedAt) return false;
    return m.completedAt.split('T')[0] === new Date().toISOString().split('T')[0];
  }).length;

  const displayList = () => {
    switch (activeSection) {
      case 'today': return todayMemories;
      case 'pinned': return pinnedMemories;
      case 'overdue': return overdueMemories;
      case 'favorites': return favoriteMemories;
      case 'all': return memories.filter(m => !m.isCompleted).slice(0, 30);
      default: return todayMemories;
    }
  };

  const recentCompleted = completedMemories.slice(0, 3);

  return (
    <div className="space-y-6 pb-6">
      {/* Greeting */}
      <div className="px-4 pt-5">
        <p className="text-xs text-white/40 mb-1">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        <h1 className="text-xl font-bold text-white">{getGreeting(userName)}</h1>
        <p className="text-xs text-white/40 mt-0.5">
          {todayMemories.length > 0
            ? `You have ${todayMemories.length} task${todayMemories.length > 1 ? 's' : ''} due today`
            : overdueMemories.length > 0
              ? `${overdueMemories.length} overdue task${overdueMemories.length > 1 ? 's' : ''} need attention`
              : 'All caught up! Great work 🎉'
          }
        </p>
      </div>

      {/* Stats Row */}
      <div className="px-4 grid grid-cols-4 gap-2">
        <StatCard
          icon={<Layers size={14} />}
          value={totalMemories}
          label="Total"
          color="text-sky-400"
          bg="bg-sky-400/10"
        />
        <StatCard
          icon={<Flame size={14} />}
          value={todayMemories.length}
          label="Today"
          color="text-amber-400"
          bg="bg-amber-400/10"
        />
        <StatCard
          icon={<CheckCircle2 size={14} />}
          value={completedToday}
          label="Done"
          color="text-emerald-400"
          bg="bg-emerald-400/10"
        />
        <StatCard
          icon={<AlertTriangle size={14} />}
          value={overdueMemories.length}
          label="Overdue"
          color="text-rose-400"
          bg="bg-rose-400/10"
        />
      </div>

      {/* Overdue Alert */}
      {overdueMemories.length > 0 && (
        <div className="mx-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-rose-500/20 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={15} className="text-rose-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-rose-400">
              {overdueMemories.length} overdue task{overdueMemories.length > 1 ? 's' : ''}
            </p>
            <p className="text-[10px] text-rose-400/60 mt-0.5 truncate">
              {overdueMemories[0].title}
              {overdueMemories.length > 1 ? ` +${overdueMemories.length - 1} more` : ''}
            </p>
          </div>
          <button
            onClick={() => setActiveSection('overdue')}
            className="text-rose-400 flex-shrink-0"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Section Tabs */}
      <div className="px-4">
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {[
            { key: 'today', label: 'Today', icon: <Clock size={12} />, count: todayMemories.length },
            { key: 'pinned', label: 'Pinned', icon: <Pin size={12} />, count: pinnedMemories.length },
            { key: 'overdue', label: 'Overdue', icon: <AlertTriangle size={12} />, count: overdueMemories.length },
            { key: 'favorites', label: 'Starred', icon: <Star size={12} />, count: favoriteMemories.length },
            { key: 'all', label: 'All Active', icon: <Layers size={12} />, count: memories.filter(m => !m.isCompleted).length },
          ].map(({ key, label, icon, count }) => (
            <button
              key={key}
              onClick={() => setActiveSection(key as typeof activeSection)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex-shrink-0
                ${activeSection === key
                  ? 'bg-[#E8A33D] text-black'
                  : 'bg-white/8 text-white/50 hover:bg-white/12 hover:text-white/80'
                }`}
            >
              {icon}
              {label}
              {count > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold
                  ${activeSection === key ? 'bg-black/20 text-black' : 'bg-white/10 text-white/60'}`}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Memory List */}
      <div className="px-4 space-y-2.5">
        {displayList().length === 0 ? (
          <EmptyState section={activeSection} onAdd={onAddNew} />
        ) : (
          displayList().map(m => (
            <MemoryCard
              key={m.id}
              memory={m}
              onToggleComplete={onToggleComplete}
              onTogglePin={onTogglePin}
              onToggleFavorite={onToggleFavorite}
              onArchive={onArchive}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))
        )}
      </div>

      {/* Recently Completed */}
      {recentCompleted.length > 0 && (
        <div className="px-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 size={14} className="text-emerald-400" />
            <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide">Recently Completed</h3>
          </div>
          <div className="space-y-2">
            {recentCompleted.map(m => (
              <MemoryCard
                key={m.id}
                memory={m}
                onToggleComplete={onToggleComplete}
                onTogglePin={onTogglePin}
                onToggleFavorite={onToggleFavorite}
                onArchive={onArchive}
                onDelete={onDelete}
                onEdit={onEdit}
                compact
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, value, label, color, bg }: {
  icon: React.ReactNode; value: number; label: string; color: string; bg: string;
}) {
  return (
    <div className="bg-[#1B1E27] rounded-2xl p-3 border border-white/6">
      <div className={`w-7 h-7 rounded-xl ${bg} ${color} flex items-center justify-center mb-2`}>
        {icon}
      </div>
      <div className="text-xl font-bold text-white">{value}</div>
      <div className="text-[10px] text-white/40">{label}</div>
    </div>
  );
}

function EmptyState({ section, onAdd }: { section: string; onAdd: () => void }) {
  const messages: Record<string, { emoji: string; text: string }> = {
    today: { emoji: '🎉', text: 'No tasks due today. Add one!' },
    pinned: { emoji: '📌', text: 'Nothing pinned yet. Pin important memories!' },
    overdue: { emoji: '✅', text: "You're all caught up — no overdue tasks!" },
    favorites: { emoji: '⭐', text: 'No favorites yet. Star your best memories!' },
    all: { emoji: '🧠', text: 'Your second brain is empty. Add a memory!' },
  };
  const { emoji, text } = messages[section] || messages.all;
  return (
    <div className="py-10 flex flex-col items-center gap-3 text-center">
      <div className="text-4xl">{emoji}</div>
      <p className="text-white/40 text-sm">{text}</p>
      <button
        onClick={onAdd}
        className="mt-1 px-4 py-2 rounded-xl text-xs font-semibold text-black bg-[#E8A33D] hover:opacity-90 transition-opacity"
      >
        + Add Memory
      </button>
    </div>
  );
}
