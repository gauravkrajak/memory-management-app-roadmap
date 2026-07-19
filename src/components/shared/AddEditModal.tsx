import { useState } from 'react';
import { Memory, Category, Priority, RepeatType, MemoryType, ChecklistItem } from '../../db/database';
import { X, Plus, Trash2 } from 'lucide-react';

const CATEGORIES: Category[] = ['Personal', 'Work', 'Finance', 'Coding', 'Health', 'Documents', 'Ideas', 'Goals'];
const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Urgent'];
const TYPES: MemoryType[] = ['note', 'task', 'reminder', 'goal', 'document'];
const REPEATS: RepeatType[] = ['none', 'daily', 'weekly', 'monthly', 'yearly'];
const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6', '#E8A33D', '#84cc16'];

const typeEmoji: Record<MemoryType, string> = {
  note: '📝', task: '✅', reminder: '🔔', goal: '🎯', document: '📄',
};

const priorityColors: Record<Priority, string> = {
  Low: 'border-slate-500 bg-slate-500/20 text-slate-300',
  Medium: 'border-sky-500 bg-sky-500/20 text-sky-300',
  High: 'border-amber-500 bg-amber-500/20 text-amber-300',
  Urgent: 'border-rose-500 bg-rose-500/20 text-rose-300',
};

interface Props {
  memory?: Memory;
  defaultCategory?: Category;
  onSave: (memory: Omit<Memory, 'id'> & { id?: number }) => void;
  onClose: () => void;
}

export function AddEditModal({ memory, defaultCategory = 'Personal', onSave, onClose }: Props) {
  const isEdit = !!memory;
  const now = new Date().toISOString();

  const [title, setTitle] = useState(memory?.title || '');
  const [description, setDescription] = useState(memory?.description || '');
  const [category, setCategory] = useState<Category>(memory?.category || defaultCategory);
  const [priority, setPriority] = useState<Priority>(memory?.priority || 'Medium');
  const [type, setType] = useState<MemoryType>(memory?.type || 'note');
  const [tags, setTags] = useState<string[]>(memory?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [reminderDate, setReminderDate] = useState(memory?.reminderDate || '');
  const [reminderTime, setReminderTime] = useState(memory?.reminderTime || '');
  const [repeat, setRepeat] = useState<RepeatType>(memory?.repeat || 'none');
  const [isPinned, setIsPinned] = useState(memory?.isPinned || false);
  const [isFavorite, setIsFavorite] = useState(memory?.isFavorite || false);
  const [color, setColor] = useState(memory?.color || '#6366f1');
  const [checklist, setChecklist] = useState<ChecklistItem[]>(memory?.checklist || []);
  const [checklistInput, setChecklistInput] = useState('');
  const [activeTab, setActiveTab] = useState<'basic' | 'advanced'>('basic');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const m: Omit<Memory, 'id'> & { id?: number } = {
      ...(memory?.id ? { id: memory.id } : {}),
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      type,
      tags,
      reminderDate: reminderDate || undefined,
      reminderTime: reminderTime || undefined,
      repeat,
      isPinned,
      isFavorite,
      isCompleted: memory?.isCompleted || false,
      isArchived: memory?.isArchived || false,
      color,
      checklist: checklist.length > 0 ? checklist : undefined,
      createdAt: memory?.createdAt || now,
      updatedAt: now,
    };
    onSave(m);
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, '-');
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
    }
    setTagInput('');
  };

  const addChecklistItem = () => {
    const t = checklistInput.trim();
    if (!t) return;
    setChecklist([...checklist, { id: Date.now().toString(), text: t, done: false }]);
    setChecklistInput('');
  };

  const toggleChecklistItem = (id: string) => {
    setChecklist(checklist.map(c => c.id === id ? { ...c, done: !c.done } : c));
  };

  const removeChecklistItem = (id: string) => {
    setChecklist(checklist.filter(c => c.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full sm:max-w-lg max-h-[92vh] sm:max-h-[85vh] bg-[#1B1E27] sm:rounded-2xl rounded-t-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/8 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ background: color + '30' }}>
              {typeEmoji[type]}
            </div>
            <h2 className="font-bold text-white text-base">
              {isEdit ? 'Edit Memory' : 'New Memory'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-white/50 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-5 pt-3 pb-0 flex-shrink-0">
          {(['basic', 'advanced'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors
                ${activeTab === tab ? 'bg-white/15 text-white' : 'text-white/40 hover:text-white/70'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {activeTab === 'basic' ? (
            <>
              {/* Type */}
              <div>
                <label className="text-xs text-white/50 mb-2 block font-medium">Type</label>
                <div className="flex gap-2 flex-wrap">
                  {TYPES.map(t => (
                    <button
                      key={t}
                      onClick={() => setType(t)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all
                        ${type === t
                          ? 'border-white/30 bg-white/15 text-white'
                          : 'border-white/10 bg-white/5 text-white/50 hover:text-white/80'
                        }`}
                    >
                      {typeEmoji[t]} {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="text-xs text-white/50 mb-1.5 block font-medium">Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => { setTitle(e.target.value); if (errors.title) setErrors({}); }}
                  placeholder="What's on your mind?"
                  className={`w-full bg-white/8 border rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30
                    focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all
                    ${errors.title ? 'border-rose-500' : 'border-white/12'}`}
                />
                {errors.title && <p className="text-rose-400 text-xs mt-1">{errors.title}</p>}
              </div>

              {/* Description */}
              <div>
                <label className="text-xs text-white/50 mb-1.5 block font-medium">Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Add more details..."
                  rows={3}
                  className="w-full bg-white/8 border border-white/12 rounded-xl px-4 py-3 text-white text-sm
                    placeholder:text-white/30 focus:outline-none focus:border-white/30 focus:bg-white/10
                    transition-all resize-none"
                />
              </div>

              {/* Category */}
              <div>
                <label className="text-xs text-white/50 mb-2 block font-medium">Category</label>
                <div className="grid grid-cols-4 gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`py-2 rounded-xl text-xs font-medium border transition-all
                        ${category === cat
                          ? 'border-white/30 bg-white/15 text-white'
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
                <label className="text-xs text-white/50 mb-2 block font-medium">Priority</label>
                <div className="flex gap-2">
                  {PRIORITIES.map(p => (
                    <button
                      key={p}
                      onClick={() => setPriority(p)}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all
                        ${priority === p ? priorityColors[p] : 'border-white/10 bg-white/5 text-white/40 hover:text-white/70'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reminder */}
              <div>
                <label className="text-xs text-white/50 mb-2 block font-medium">Reminder</label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={reminderDate}
                    onChange={e => setReminderDate(e.target.value)}
                    className="flex-1 bg-white/8 border border-white/12 rounded-xl px-3 py-2.5 text-white text-sm
                      focus:outline-none focus:border-white/30 transition-all"
                    style={{ colorScheme: 'dark' }}
                  />
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={e => setReminderTime(e.target.value)}
                    className="w-28 bg-white/8 border border-white/12 rounded-xl px-3 py-2.5 text-white text-sm
                      focus:outline-none focus:border-white/30 transition-all"
                    style={{ colorScheme: 'dark' }}
                  />
                </div>
              </div>

              {/* Repeat */}
              <div>
                <label className="text-xs text-white/50 mb-2 block font-medium">Repeat</label>
                <div className="flex gap-2 flex-wrap">
                  {REPEATS.map(r => (
                    <button
                      key={r}
                      onClick={() => setRepeat(r)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border capitalize transition-all
                        ${repeat === r
                          ? 'border-sky-500 bg-sky-500/20 text-sky-300'
                          : 'border-white/10 bg-white/5 text-white/50 hover:text-white/80'
                        }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Color */}
              <div>
                <label className="text-xs text-white/50 mb-2 block font-medium">Accent Color</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full transition-all hover:scale-110
                        ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[#1B1E27] scale-110' : ''}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="text-xs text-white/50 mb-2 block font-medium">Tags</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    placeholder="Add tag..."
                    className="flex-1 bg-white/8 border border-white/12 rounded-xl px-3 py-2.5 text-white text-sm
                      placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-all"
                  />
                  <button
                    onClick={addTag}
                    className="px-3 py-2.5 bg-white/10 hover:bg-white/15 rounded-xl text-white/70 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-white/10 rounded-lg text-xs text-white/60"
                      >
                        #{tag}
                        <button onClick={() => setTags(tags.filter(t => t !== tag))} className="text-white/30 hover:text-rose-400">
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Checklist */}
              <div>
                <label className="text-xs text-white/50 mb-2 block font-medium">Checklist</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={checklistInput}
                    onChange={e => setChecklistInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addChecklistItem())}
                    placeholder="Add checklist item..."
                    className="flex-1 bg-white/8 border border-white/12 rounded-xl px-3 py-2.5 text-white text-sm
                      placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-all"
                  />
                  <button
                    onClick={addChecklistItem}
                    className="px-3 py-2.5 bg-white/10 hover:bg-white/15 rounded-xl text-white/70 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                {checklist.length > 0 && (
                  <div className="space-y-1.5">
                    {checklist.map(item => (
                      <div key={item.id} className="flex items-center gap-2 p-2 bg-white/5 rounded-xl">
                        <button onClick={() => toggleChecklistItem(item.id)}>
                          {item.done
                            ? <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                                <div className="w-2 h-2 border-l border-b border-white transform -rotate-45 translate-y-[-1px]" />
                              </div>
                            : <div className="w-4 h-4 rounded-full border border-white/20" />
                          }
                        </button>
                        <span className={`flex-1 text-xs ${item.done ? 'line-through text-white/30' : 'text-white/70'}`}>
                          {item.text}
                        </span>
                        <button onClick={() => removeChecklistItem(item.id)} className="text-white/25 hover:text-rose-400">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Options */}
              <div>
                <label className="text-xs text-white/50 mb-2 block font-medium">Options</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsPinned(!isPinned)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium border transition-all
                      ${isPinned ? 'border-amber-500/50 bg-amber-500/15 text-amber-400' : 'border-white/10 bg-white/5 text-white/50'}`}
                  >
                    📌 {isPinned ? 'Pinned' : 'Pin'}
                  </button>
                  <button
                    onClick={() => setIsFavorite(!isFavorite)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium border transition-all
                      ${isFavorite ? 'border-amber-500/50 bg-amber-500/15 text-amber-400' : 'border-white/10 bg-white/5 text-white/50'}`}
                  >
                    ⭐ {isFavorite ? 'Favorited' : 'Favorite'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-5 py-4 border-t border-white/8 flex-shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-white/12 text-white/60 text-sm font-medium hover:bg-white/8 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-black transition-all hover:opacity-90 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #E8A33D, #f59e0b)' }}
          >
            {isEdit ? 'Update' : 'Save Memory'}
          </button>
        </div>
      </div>
    </div>
  );
}
