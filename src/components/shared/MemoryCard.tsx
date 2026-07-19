import { useState } from 'react';
import { Memory } from '../../db/database';
import { CategoryBadge } from './CategoryBadge';
import { PriorityDot } from './PriorityBadge';
import {
  CheckCircle2, Circle, Pin, PinOff, Star, Archive,
  Trash2, Edit3, ChevronDown, ChevronUp, Bell, Repeat2,
  MoreVertical
} from 'lucide-react';
import { format, isToday, isPast, parseISO } from 'date-fns';

interface Props {
  memory: Memory;
  onToggleComplete: (m: Memory) => void;
  onTogglePin: (m: Memory) => void;
  onToggleFavorite: (m: Memory) => void;
  onArchive: (m: Memory) => void;
  onDelete: (id: number) => void;
  onEdit: (m: Memory) => void;
  compact?: boolean;
}

const typeEmoji: Record<string, string> = {
  note: '📝',
  task: '✅',
  reminder: '🔔',
  goal: '🎯',
  document: '📄',
};

export function MemoryCard({
  memory, onToggleComplete, onTogglePin, onToggleFavorite,
  onArchive, onDelete, onEdit, compact = false
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const hasReminder = memory.reminderDate;
  const reminderPast = hasReminder && !memory.isCompleted &&
    isPast(parseISO(memory.reminderDate + 'T' + (memory.reminderTime || '23:59')));
  const reminderToday = hasReminder && isToday(parseISO(memory.reminderDate!));

  const accentColor = memory.color || '#6366f1';

  const completedChecklist = memory.checklist?.filter(c => c.done).length || 0;
  const totalChecklist = memory.checklist?.length || 0;

  return (
    <div
      className={`relative group bg-[#1B1E27] rounded-2xl border transition-all duration-200 overflow-hidden
        ${memory.isCompleted
          ? 'border-white/5 opacity-60'
          : memory.isPinned
            ? 'border-white/15 shadow-lg shadow-black/30'
            : 'border-white/8 hover:border-white/15 hover:shadow-md hover:shadow-black/20'
        }`}
      style={{ borderLeftColor: accentColor, borderLeftWidth: 3 }}
    >
      {/* Pin indicator */}
      {memory.isPinned && (
        <div className="absolute top-2 right-2 z-10">
          <Pin size={11} className="text-amber-400 fill-amber-400" />
        </div>
      )}

      <div className={`p-4 ${compact ? 'py-3' : ''}`}>
        <div className="flex items-start gap-3">
          {/* Complete toggle */}
          <button
            onClick={() => onToggleComplete(memory)}
            className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110"
          >
            {memory.isCompleted
              ? <CheckCircle2 size={20} className="text-emerald-400" />
              : <Circle size={20} className="text-white/25 hover:text-white/60" />
            }
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 flex-wrap">
              <span className="text-sm">{typeEmoji[memory.type]}</span>
              <h3 className={`font-semibold text-sm leading-snug flex-1 min-w-0
                ${memory.isCompleted ? 'line-through text-white/40' : 'text-white/90'}`}>
                {memory.title}
              </h3>
              <PriorityDot priority={memory.priority} />
            </div>

            {/* Description (truncated unless expanded) */}
            {memory.description && !compact && (
              <p className={`text-xs text-white/50 mt-1.5 leading-relaxed
                ${expanded ? '' : 'line-clamp-2'}`}>
                {memory.description}
              </p>
            )}

            {/* Checklist progress */}
            {totalChecklist > 0 && !compact && (
              <div className="mt-2">
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                      style={{ width: `${(completedChecklist / totalChecklist) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-white/40">{completedChecklist}/{totalChecklist}</span>
                </div>
              </div>
            )}

            {/* Tags */}
            {memory.tags.length > 0 && !compact && (
              <div className="flex flex-wrap gap-1 mt-2">
                {memory.tags.slice(0, 3).map(tag => (
                  <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-white/8 text-white/40">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <CategoryBadge category={memory.category} />

              {hasReminder && (
                <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full
                  ${reminderPast ? 'text-rose-400 bg-rose-400/10' :
                    reminderToday ? 'text-amber-400 bg-amber-400/10' :
                    'text-white/35 bg-white/8'}`}>
                  {reminderPast ? '⚠️' : <Bell size={9} />}
                  {reminderToday ? 'Today' : memory.reminderDate}
                  {memory.reminderTime && ` ${memory.reminderTime}`}
                </span>
              )}

              {memory.repeat !== 'none' && (
                <span className="inline-flex items-center gap-1 text-[10px] text-sky-400/70">
                  <Repeat2 size={9} /> {memory.repeat}
                </span>
              )}

              <span className="text-[10px] text-white/25 ml-auto">
                {format(parseISO(memory.createdAt), 'MMM d')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hover actions */}
      <div className={`absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1
        opacity-0 group-hover:opacity-100 transition-opacity duration-150
        ${memory.isPinned ? 'right-7' : ''}`}>
        <button
          onClick={() => onEdit(memory)}
          className="p-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-white/50 hover:text-white transition-colors"
        >
          <Edit3 size={13} />
        </button>
        <button
          onClick={() => onToggleFavorite(memory)}
          className={`p-1.5 rounded-lg bg-white/8 hover:bg-white/15 transition-colors
            ${memory.isFavorite ? 'text-amber-400' : 'text-white/50 hover:text-amber-400'}`}
        >
          <Star size={13} className={memory.isFavorite ? 'fill-amber-400' : ''} />
        </button>
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-white/50 hover:text-white transition-colors"
          >
            <MoreVertical size={13} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-8 z-50 bg-[#252832] border border-white/10 rounded-xl shadow-xl w-40 overflow-hidden">
              <button
                onClick={() => { onTogglePin(memory); setMenuOpen(false); }}
                className="flex items-center gap-2 w-full px-3 py-2.5 text-xs text-white/70 hover:bg-white/8 hover:text-white transition-colors"
              >
                {memory.isPinned ? <PinOff size={13} /> : <Pin size={13} />}
                {memory.isPinned ? 'Unpin' : 'Pin'}
              </button>
              <button
                onClick={() => { onArchive(memory); setMenuOpen(false); }}
                className="flex items-center gap-2 w-full px-3 py-2.5 text-xs text-white/70 hover:bg-white/8 hover:text-white transition-colors"
              >
                <Archive size={13} />
                Archive
              </button>
              <button
                onClick={() => { onDelete(memory.id!); setMenuOpen(false); }}
                className="flex items-center gap-2 w-full px-3 py-2.5 text-xs text-rose-400 hover:bg-rose-400/10 transition-colors"
              >
                <Trash2 size={13} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Expand button for description */}
      {memory.description && memory.description.length > 80 && !compact && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center py-1 text-white/25 hover:text-white/50 transition-colors border-t border-white/5"
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      )}
    </div>
  );
}
