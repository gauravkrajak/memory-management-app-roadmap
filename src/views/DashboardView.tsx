import React from 'react';
import { Memory, Category } from '../db/database';
import { CategoryBadge, categoryColor } from '../components/shared/CategoryBadge';
import {
  BarChart3, TrendingUp, CheckCircle2, Circle, Clock,
  AlertTriangle, Target, Layers, Award, Zap
} from 'lucide-react';
import { format, parseISO, startOfWeek, eachDayOfInterval, addDays, isToday, isSameDay } from 'date-fns';

interface Props {
  memories: Memory[];
  todayMemories: Memory[];
  overdueMemories: Memory[];
  completedMemories: Memory[];
}

const CATEGORIES: Category[] = ['Personal', 'Work', 'Finance', 'Coding', 'Health', 'Documents', 'Ideas', 'Goals'];

export function DashboardView({ memories, overdueMemories, completedMemories }: Omit<Props, 'todayMemories'> & { todayMemories?: Memory[] }) {
  const total = memories.length;
  const completed = completedMemories.length;
  const active = memories.filter(m => !m.isCompleted).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: addDays(weekStart, 6) });

  const activityByDay = weekDays.map(day => {
    const created = memories.filter(m => isSameDay(parseISO(m.createdAt), day)).length;
    const done = memories.filter(m => m.completedAt && isSameDay(parseISO(m.completedAt), day)).length;
    return { day, created, done };
  });

  const maxActivity = Math.max(...activityByDay.map(d => d.created + d.done), 1);

  const categoryStats = CATEGORIES.map(cat => {
    const catMemories = memories.filter(m => m.category === cat);
    const catCompleted = catMemories.filter(m => m.isCompleted).length;
    return {
      category: cat,
      total: catMemories.length,
      completed: catCompleted,
      rate: catMemories.length > 0 ? Math.round((catCompleted / catMemories.length) * 100) : 0,
    };
  }).filter(s => s.total > 0).sort((a, b) => b.total - a.total);

  const priorityData = [
    { label: 'Urgent', count: memories.filter(m => m.priority === 'Urgent' && !m.isCompleted).length, color: 'bg-rose-400', text: 'text-rose-400' },
    { label: 'High', count: memories.filter(m => m.priority === 'High' && !m.isCompleted).length, color: 'bg-amber-400', text: 'text-amber-400' },
    { label: 'Medium', count: memories.filter(m => m.priority === 'Medium' && !m.isCompleted).length, color: 'bg-sky-400', text: 'text-sky-400' },
    { label: 'Low', count: memories.filter(m => m.priority === 'Low' && !m.isCompleted).length, color: 'bg-slate-400', text: 'text-slate-400' },
  ];

  const typeBreakdown = ['note', 'task', 'reminder', 'goal', 'document'].map(t => ({
    type: t,
    count: memories.filter(m => m.type === t).length,
    emoji: { note: '📝', task: '✅', reminder: '🔔', goal: '🎯', document: '📄' }[t],
  })).filter(t => t.count > 0);

  const recentActivity = [...memories]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-5 pb-6 px-4 pt-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <BarChart3 size={20} className="text-[#E8A33D]" />
          Dashboard
        </h1>
        <p className="text-xs text-white/40 mt-0.5">Your memory at a glance</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 gap-3">
        <BigStatCard
          icon={<Layers size={20} />}
          value={total}
          label="Total Memories"
          sub="All time"
          color="text-sky-400"
          bg="from-sky-500/15 to-sky-500/5"
        />
        <BigStatCard
          icon={<CheckCircle2 size={20} />}
          value={completed}
          label="Completed"
          sub={`${completionRate}% rate`}
          color="text-emerald-400"
          bg="from-emerald-500/15 to-emerald-500/5"
        />
        <BigStatCard
          icon={<Circle size={20} />}
          value={active}
          label="Active Tasks"
          sub="In progress"
          color="text-violet-400"
          bg="from-violet-500/15 to-violet-500/5"
        />
        <BigStatCard
          icon={<AlertTriangle size={20} />}
          value={overdueMemories.length}
          label="Overdue"
          sub="Need attention"
          color="text-rose-400"
          bg="from-rose-500/15 to-rose-500/5"
        />
      </div>

      {/* Completion Ring */}
      <div className="bg-[#1B1E27] rounded-2xl border border-white/8 p-5">
        <h3 className="text-sm font-semibold text-white/70 mb-4">Completion Overview</h3>
        <div className="flex items-center gap-6">
          <div className="relative w-20 h-20 flex-shrink-0">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="30" fill="none" stroke="white" strokeOpacity="0.08" strokeWidth="8" />
              <circle
                cx="40" cy="40" r="30" fill="none"
                stroke="#10b981" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 30}`}
                strokeDashoffset={`${2 * Math.PI * 30 * (1 - completionRate / 100)}`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold text-white">{completionRate}%</span>
            </div>
          </div>
          <div className="flex-1 space-y-2.5">
            {[
              { label: 'Completed', value: completed, color: 'bg-emerald-400' },
              { label: 'Active', value: active, color: 'bg-sky-400' },
              { label: 'Overdue', value: overdueMemories.length, color: 'bg-rose-400' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${item.color}`} />
                <span className="text-xs text-white/50 flex-1">{item.label}</span>
                <span className="text-xs font-semibold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Activity */}
      <div className="bg-[#1B1E27] rounded-2xl border border-white/8 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white/70 flex items-center gap-2">
            <TrendingUp size={14} className="text-[#E8A33D]" />
            This Week
          </h3>
          <div className="flex items-center gap-3 text-[10px] text-white/40">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[#E8A33D]" />Added</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-400" />Done</span>
          </div>
        </div>
        <div className="flex items-end gap-2 h-24">
          {activityByDay.map(({ day, created, done }) => {
            const total = created + done;
            const height = total === 0 ? 0 : Math.max(15, (total / maxActivity) * 100);
            const doneHeight = done === 0 ? 0 : (done / Math.max(total, 1)) * height;
            const createdHeight = height - doneHeight;
            return (
              <div key={day.toISOString()} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex flex-col justify-end" style={{ height: 80 }}>
                  <div className="w-full flex flex-col gap-0.5 rounded-t-lg overflow-hidden">
                    {createdHeight > 0 && (
                      <div
                        className="w-full rounded-t-lg"
                        style={{
                          height: createdHeight,
                          background: isToday(day) ? '#E8A33D' : 'rgba(232,163,61,0.35)'
                        }}
                      />
                    )}
                    {doneHeight > 0 && (
                      <div
                        className="w-full"
                        style={{ height: doneHeight, background: 'rgba(52,211,153,0.6)' }}
                      />
                    )}
                    {total === 0 && (
                      <div className="w-full rounded-lg" style={{ height: 4, background: 'rgba(255,255,255,0.06)' }} />
                    )}
                  </div>
                </div>
                <span className={`text-[9px] font-medium ${isToday(day) ? 'text-[#E8A33D]' : 'text-white/30'}`}>
                  {format(day, 'EEE')[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="bg-[#1B1E27] rounded-2xl border border-white/8 p-5">
        <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
          <Zap size={14} className="text-amber-400" />
          Priority Breakdown (Active)
        </h3>
        <div className="space-y-3">
          {priorityData.map(item => {
            const maxPriority = Math.max(...priorityData.map(p => p.count), 1);
            return (
              <div key={item.label} className="flex items-center gap-3">
                <span className={`text-xs w-12 ${item.text} font-medium`}>{item.label}</span>
                <div className="flex-1 h-2 bg-white/8 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-700`}
                    style={{ width: `${(item.count / maxPriority) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-white/50 w-4 text-right">{item.count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Breakdown */}
      {categoryStats.length > 0 && (
        <div className="bg-[#1B1E27] rounded-2xl border border-white/8 p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
            <Target size={14} className="text-violet-400" />
            By Category
          </h3>
          <div className="space-y-3">
            {categoryStats.map(s => (
              <div key={s.category}>
                <div className="flex items-center justify-between mb-1">
                  <CategoryBadge category={s.category} />
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-white/30">{s.completed}/{s.total}</span>
                    <span className="text-[10px] text-white/50 font-medium">{s.rate}%</span>
                  </div>
                </div>
                <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${categoryColor(s.category).replace('text-', 'bg-')}`}
                    style={{ width: `${s.rate}%`, opacity: 0.7 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Type Breakdown */}
      {typeBreakdown.length > 0 && (
        <div className="bg-[#1B1E27] rounded-2xl border border-white/8 p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
            <Award size={14} className="text-sky-400" />
            Memory Types
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {typeBreakdown.map(t => (
              <div key={t.type} className="bg-white/5 rounded-xl p-3 text-center">
                <div className="text-xl mb-1">{t.emoji}</div>
                <div className="text-lg font-bold text-white">{t.count}</div>
                <div className="text-[10px] text-white/40 capitalize">{t.type}s</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-[#1B1E27] rounded-2xl border border-white/8 p-5">
        <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
          <Clock size={14} className="text-white/50" />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {recentActivity.map(m => (
            <div key={m.id} className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0"
                style={{ background: (m.color || '#6366f1') + '20' }}
              >
                {{ note: '📝', task: '✅', reminder: '🔔', goal: '🎯', document: '📄' }[m.type]}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium truncate ${m.isCompleted ? 'text-white/40 line-through' : 'text-white/80'}`}>
                  {m.title}
                </p>
                <p className="text-[10px] text-white/30">
                  {format(parseISO(m.updatedAt), 'MMM d, h:mm a')}
                </p>
              </div>
              <CategoryBadge category={m.category} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BigStatCard({ icon, value, label, sub, color, bg }: {
  icon: React.ReactNode; value: number; label: string; sub: string; color: string; bg: string;
}) {
  return (
    <div className={`bg-gradient-to-br ${bg} bg-[#1B1E27] border border-white/8 rounded-2xl p-4`}>
      <div className={`${color} mb-3`}>{icon}</div>
      <div className="text-2xl font-bold text-white mb-0.5">{value}</div>
      <div className="text-xs text-white/70 font-medium">{label}</div>
      <div className="text-[10px] text-white/30 mt-0.5">{sub}</div>
    </div>
  );
}
