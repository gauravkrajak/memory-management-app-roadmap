import React, { useState } from 'react';
import { Memory, Category } from '../db/database';
import { MemoryCard } from '../components/shared/MemoryCard';
import { categoryBg, categoryColor } from '../components/shared/CategoryBadge';
import { ChevronRight, ChevronDown, User, Briefcase, DollarSign, Code2, Heart, FileText, Lightbulb, Target } from 'lucide-react';

interface Props {
  memories: Memory[];
  onToggleComplete: (m: Memory) => void;
  onTogglePin: (m: Memory) => void;
  onToggleFavorite: (m: Memory) => void;
  onArchive: (m: Memory) => void;
  onDelete: (id: number) => void;
  onEdit: (m: Memory) => void;
  onAdd: (category: Category) => void;
}

const CATEGORIES: Category[] = ['Personal', 'Work', 'Finance', 'Coding', 'Health', 'Documents', 'Ideas', 'Goals'];

const categoryIcons: Record<Category, React.ReactNode> = {
  Personal: <User size={18} />,
  Work: <Briefcase size={18} />,
  Finance: <DollarSign size={18} />,
  Coding: <Code2 size={18} />,
  Health: <Heart size={18} />,
  Documents: <FileText size={18} />,
  Ideas: <Lightbulb size={18} />,
  Goals: <Target size={18} />,
};

const categoryDescriptions: Record<Category, string> = {
  Personal: 'Life, family, personal goals',
  Work: 'Professional tasks and projects',
  Finance: 'Money, investments, budgets',
  Coding: 'Dev notes, projects, snippets',
  Health: 'Fitness, diet, medical',
  Documents: 'Important papers, forms',
  Ideas: 'Creative thoughts, concepts',
  Goals: 'Long-term dreams, milestones',
};

export function CategoriesView({ memories, onToggleComplete, onTogglePin, onToggleFavorite, onArchive, onDelete, onEdit, onAdd }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);

  if (selectedCategory) {
    const catMemories = memories.filter(m => m.category === selectedCategory);
    const activeMemories = catMemories.filter(m => !m.isCompleted);
    const doneMemories = catMemories.filter(m => m.isCompleted);

    return (
      <div className="pb-6">
        {/* Category Header */}
        <div className={`${categoryBg(selectedCategory)} px-4 pt-5 pb-6`}>
          <button
            onClick={() => setSelectedCategory(null)}
            className="text-xs text-white/50 hover:text-white/80 mb-3 flex items-center gap-1 transition-colors"
          >
            ← All Categories
          </button>
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl ${categoryBg(selectedCategory)} flex items-center justify-center ${categoryColor(selectedCategory)}`}>
              {categoryIcons[selectedCategory]}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{selectedCategory}</h1>
              <p className="text-xs text-white/40">{categoryDescriptions[selectedCategory]}</p>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-xs text-white/60">{catMemories.length} total</span>
                <span className="text-xs text-emerald-400">{doneMemories.length} done</span>
                <span className="text-xs text-sky-400">{activeMemories.length} active</span>
              </div>
            </div>
          </div>
          {/* Progress bar */}
          {catMemories.length > 0 && (
            <div className="mt-4">
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-700"
                  style={{ width: `${(doneMemories.length / catMemories.length) * 100}%` }}
                />
              </div>
              <p className="text-[10px] text-white/30 mt-1">
                {catMemories.length > 0 ? Math.round((doneMemories.length / catMemories.length) * 100) : 0}% completion rate
              </p>
            </div>
          )}
        </div>

        <div className="px-4 space-y-2.5 mt-4">
          {/* Add button */}
          <button
            onClick={() => onAdd(selectedCategory)}
            className="w-full py-3 rounded-2xl border border-dashed border-white/15 text-white/40 text-sm hover:border-white/30 hover:text-white/70 transition-all"
          >
            + Add {selectedCategory} Memory
          </button>

          {/* Active */}
          {activeMemories.length === 0 && doneMemories.length === 0 ? (
            <div className="py-12 text-center">
              <div className="text-4xl mb-3">{['Personal', 'Work'].includes(selectedCategory) ? '📋' : '📂'}</div>
              <p className="text-white/40 text-sm">No memories in {selectedCategory} yet</p>
            </div>
          ) : (
            activeMemories.map(m => (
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

          {/* Completed section */}
          {doneMemories.length > 0 && (
            <div>
              <button
                onClick={() => setShowCompleted(!showCompleted)}
                className="flex items-center gap-2 w-full py-2 text-xs text-white/40 hover:text-white/60 transition-colors"
              >
                {showCompleted ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                Completed ({doneMemories.length})
              </button>
              {showCompleted && (
                <div className="space-y-2 mt-1">
                  {doneMemories.map(m => (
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
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-6 px-4 pt-5">
      <div>
        <h1 className="text-xl font-bold text-white">Categories</h1>
        <p className="text-xs text-white/40 mt-0.5">Browse your memories by category</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {CATEGORIES.map(cat => {
          const catMemories = memories.filter(m => m.category === cat);
          const completed = catMemories.filter(m => m.isCompleted).length;
          const active = catMemories.filter(m => !m.isCompleted).length;
          const rate = catMemories.length > 0 ? Math.round((completed / catMemories.length) * 100) : 0;

          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="bg-[#1B1E27] rounded-2xl border border-white/8 p-4 text-left hover:border-white/15 hover:shadow-md hover:shadow-black/20 transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${categoryBg(cat)} ${categoryColor(cat)} flex items-center justify-center`}>
                  {categoryIcons[cat]}
                </div>
                <ChevronRight size={14} className="text-white/20 group-hover:text-white/50 transition-colors mt-1" />
              </div>
              <h3 className="font-semibold text-white text-sm mb-0.5">{cat}</h3>
              <p className="text-[10px] text-white/35 mb-3 line-clamp-1">{categoryDescriptions[cat]}</p>

              {catMemories.length > 0 ? (
                <>
                  <div className="h-1 bg-white/8 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full ${categoryColor(cat).replace('text-', 'bg-')}`}
                      style={{ width: `${rate}%`, opacity: 0.7 }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-white/35">{catMemories.length} items</span>
                    <span className={`text-[10px] font-medium ${categoryColor(cat)}`}>{active} active</span>
                  </div>
                </>
              ) : (
                <div className="text-[10px] text-white/25 italic">Empty</div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
