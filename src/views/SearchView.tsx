import { useState, useCallback, useEffect } from 'react';
import { Memory, Category, Priority, MemoryType } from '../db/database';
import { MemoryCard } from '../components/shared/MemoryCard';
import { Search, X, SlidersHorizontal } from 'lucide-react';

interface Props {
  onSearch: (q: string) => Promise<Memory[]>;
  onToggleComplete: (m: Memory) => void;
  onTogglePin: (m: Memory) => void;
  onToggleFavorite: (m: Memory) => void;
  onArchive: (m: Memory) => void;
  onDelete: (id: number) => void;
  onEdit: (m: Memory) => void;
}

const CATEGORIES: Category[] = ['Personal', 'Work', 'Finance', 'Coding', 'Health', 'Documents', 'Ideas', 'Goals'];
const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Urgent'];
const TYPES: MemoryType[] = ['note', 'task', 'reminder', 'goal', 'document'];

export function SearchView({ onSearch, onToggleComplete, onTogglePin, onToggleFavorite, onArchive, onDelete, onEdit }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Memory[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<Category | ''>('');
  const [filterPriority, setFilterPriority] = useState<Priority | ''>('');
  const [filterType, setFilterType] = useState<MemoryType | ''>('');
  const [filterCompleted, setFilterCompleted] = useState<'all' | 'active' | 'done'>('all');

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim() && !filterCategory && !filterPriority && !filterType && filterCompleted === 'all') {
      setResults([]);
      setHasSearched(false);
      return;
    }
    let res = await onSearch(q);

    if (filterCategory) res = res.filter(m => m.category === filterCategory);
    if (filterPriority) res = res.filter(m => m.priority === filterPriority);
    if (filterType) res = res.filter(m => m.type === filterType);
    if (filterCompleted === 'active') res = res.filter(m => !m.isCompleted);
    if (filterCompleted === 'done') res = res.filter(m => m.isCompleted);

    setResults(res);
    setHasSearched(true);
  }, [onSearch, filterCategory, filterPriority, filterType, filterCompleted]);

  useEffect(() => {
    const t = setTimeout(() => doSearch(query), 250);
    return () => clearTimeout(t);
  }, [query, doSearch]);

  const clearAll = () => {
    setQuery('');
    setFilterCategory('');
    setFilterPriority('');
    setFilterType('');
    setFilterCompleted('all');
    setResults([]);
    setHasSearched(false);
  };

  const hasFilters = filterCategory || filterPriority || filterType || filterCompleted !== 'all';

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="px-4 pt-5">
        <h1 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
          <Search size={20} className="text-[#E8A33D]" />
          Search
        </h1>

        {/* Search Input */}
        <div className="relative">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search memories, tags, categories..."
            autoFocus
            className="w-full bg-[#1B1E27] border border-white/12 rounded-2xl pl-10 pr-10 py-3.5 text-white text-sm
              placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-all"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center justify-between mt-3">
          <button
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all
              ${isFiltersOpen || hasFilters
                ? 'bg-[#E8A33D] text-black'
                : 'bg-white/8 text-white/60 hover:bg-white/12'
              }`}
          >
            <SlidersHorizontal size={13} />
            Filters
            {hasFilters && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
          </button>

          {(hasSearched || hasFilters) && (
            <button
              onClick={clearAll}
              className="text-xs text-white/40 hover:text-white/70 transition-colors"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Filters Panel */}
        {isFiltersOpen && (
          <div className="mt-3 p-4 bg-[#1B1E27] border border-white/8 rounded-2xl space-y-4">
            {/* Status */}
            <div>
              <label className="text-[10px] text-white/40 font-semibold uppercase tracking-wide mb-2 block">Status</label>
              <div className="flex gap-2">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'active', label: 'Active' },
                  { key: 'done', label: 'Done' },
                ].map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => setFilterCompleted(opt.key as typeof filterCompleted)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all
                      ${filterCompleted === opt.key
                        ? 'border-white/30 bg-white/15 text-white'
                        : 'border-white/10 bg-white/5 text-white/50'
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="text-[10px] text-white/40 font-semibold uppercase tracking-wide mb-2 block">Category</label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(filterCategory === cat ? '' : cat)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-medium border transition-all
                      ${filterCategory === cat
                        ? 'border-[#E8A33D]/50 bg-[#E8A33D]/15 text-[#E8A33D]'
                        : 'border-white/10 bg-white/5 text-white/50 hover:text-white/80'
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="text-[10px] text-white/40 font-semibold uppercase tracking-wide mb-2 block">Priority</label>
              <div className="flex gap-2">
                {PRIORITIES.map(p => (
                  <button
                    key={p}
                    onClick={() => setFilterPriority(filterPriority === p ? '' : p)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-medium border transition-all
                      ${filterPriority === p
                        ? 'border-white/30 bg-white/15 text-white'
                        : 'border-white/10 bg-white/5 text-white/40 hover:text-white/70'
                      }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Type */}
            <div>
              <label className="text-[10px] text-white/40 font-semibold uppercase tracking-wide mb-2 block">Type</label>
              <div className="flex gap-2 flex-wrap">
                {TYPES.map(t => (
                  <button
                    key={t}
                    onClick={() => setFilterType(filterType === t ? '' : t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border capitalize transition-all
                      ${filterType === t
                        ? 'border-white/30 bg-white/15 text-white'
                        : 'border-white/10 bg-white/5 text-white/50 hover:text-white/80'
                      }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="px-4">
        {hasSearched && (
          <p className="text-xs text-white/40 mb-3">
            {results.length === 0
              ? 'No results found'
              : `${results.length} result${results.length > 1 ? 's' : ''} found`
            }
          </p>
        )}

        {results.length > 0 ? (
          <div className="space-y-2.5">
            {results.map(m => (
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
            ))}
          </div>
        ) : !hasSearched ? (
          <div className="py-16 flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center">
              <Search size={28} className="text-white/20" />
            </div>
            <div className="text-center">
              <p className="text-white/40 text-sm font-medium">Search your memories</p>
              <p className="text-white/25 text-xs mt-1">Find notes, tasks, reminders by title, tags, or category</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {['passport', 'coding', 'finance', 'health', 'work'].map(tag => (
                <button
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="px-3 py-1.5 bg-white/6 rounded-xl text-xs text-white/40 hover:bg-white/12 hover:text-white/70 transition-colors"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-16 flex flex-col items-center gap-3">
            <div className="text-4xl">🔍</div>
            <p className="text-white/40 text-sm">Nothing found for "{query}"</p>
            <p className="text-white/25 text-xs">Try different keywords or remove filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
