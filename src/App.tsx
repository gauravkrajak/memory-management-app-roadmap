import { useState, useEffect } from 'react';
import { useMemories } from './hooks/useMemories';
import { useSettings } from './hooks/useSettings';
import { Memory, Category } from './db/database';
import { AddEditModal } from './components/shared/AddEditModal';
import { HomeView } from './views/HomeView';
import { DashboardView } from './views/DashboardView';
import { SearchView } from './views/SearchView';
import { CategoriesView } from './views/CategoriesView';
import { SettingsView } from './views/SettingsView';
import { ArchiveView } from './views/ArchiveView';
import {
  Home, BarChart3, Search, Grid3X3, Settings, Plus, Brain
} from 'lucide-react';

type Tab = 'home' | 'dashboard' | 'search' | 'categories' | 'settings';

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [showModal, setShowModal] = useState(false);
  const [editMemory, setEditMemory] = useState<Memory | undefined>(undefined);
  const [defaultCategory, setDefaultCategory] = useState<Category>('Personal');
  const [showArchive, setShowArchive] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const {
    memories, loading, add, update, remove, toggleComplete, togglePin,
    toggleFavorite, archive, search, getArchived, todayMemories,
    overdueMemories, pinnedMemories, completedMemories, favoriteMemories,
  } = useMemories();

  const { settings, updateSettings } = useSettings();

  // Apply accent color as CSS variable
  useEffect(() => {
    if (settings?.accentColor) {
      document.documentElement.style.setProperty('--accent', settings.accentColor);
    }
  }, [settings?.accentColor]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleAdd = async (memory: Omit<Memory, 'id'> & { id?: number }) => {
    if (memory.id) {
      await update(memory as Memory);
      showToast('Memory updated ✓');
    } else {
      await add(memory);
      showToast('Memory saved ✓');
    }
    setShowModal(false);
    setEditMemory(undefined);
  };

  const handleEdit = (m: Memory) => {
    setEditMemory(m);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    await remove(id);
    showToast('Deleted', 'error');
  };

  const handleArchive = async (m: Memory) => {
    await archive(m);
    showToast('Archived');
  };

  const handleRestore = async (m: Memory) => {
    await update(m);
    showToast('Restored ✓');
  };

  const handleAddNew = (cat?: Category) => {
    setEditMemory(undefined);
    setDefaultCategory(cat || settings?.defaultCategory || 'Personal');
    setShowModal(true);
  };

  const handleRequestNotification = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  useEffect(() => {
    handleRequestNotification();
    document.documentElement.classList.add('dark');
  }, []);

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-[#0F1117] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-[#E8A33D]/20 flex items-center justify-center animate-pulse">
            <Brain size={30} className="text-[#E8A33D]" />
          </div>
          <p className="text-white/40 text-sm animate-pulse">Loading Second Brain...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1117] flex flex-col max-w-md mx-auto relative">
      {/* Top bar */}
      <header className="flex items-center justify-between px-4 pt-12 pb-2 flex-shrink-0 bg-[#0F1117]/95 backdrop-blur-xl sticky top-0 z-30 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#E8A33D]/20 flex items-center justify-center">
            <Brain size={16} className="text-[#E8A33D]" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-none">Second Brain</h1>
            <p className="text-[10px] text-white/35 leading-none mt-0.5">Remember everything</p>
          </div>
        </div>
        <button
          onClick={() => handleAddNew()}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-black transition-all hover:opacity-90 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #E8A33D, #f59e0b)' }}
        >
          <Plus size={14} />
          Add
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24">
        {showArchive ? (
          <ArchiveView
            getArchived={getArchived}
            onToggleComplete={toggleComplete}
            onTogglePin={togglePin}
            onToggleFavorite={toggleFavorite}
            onArchive={handleArchive}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onRestore={handleRestore}
            onBack={() => setShowArchive(false)}
          />
        ) : tab === 'home' ? (
          <HomeView
            memories={memories}
            todayMemories={todayMemories}
            overdueMemories={overdueMemories}
            pinnedMemories={pinnedMemories}
            favoriteMemories={favoriteMemories}
            completedMemories={completedMemories}
            userName={settings.name}
            onToggleComplete={toggleComplete}
            onTogglePin={togglePin}
            onToggleFavorite={toggleFavorite}
            onArchive={handleArchive}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onAddNew={() => handleAddNew()}
          />
        ) : tab === 'dashboard' ? (
          <DashboardView
            memories={memories}
            todayMemories={todayMemories}
            overdueMemories={overdueMemories}
            completedMemories={completedMemories}
          />
        ) : tab === 'search' ? (
          <SearchView
            onSearch={search}
            onToggleComplete={toggleComplete}
            onTogglePin={togglePin}
            onToggleFavorite={toggleFavorite}
            onArchive={handleArchive}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        ) : tab === 'categories' ? (
          <CategoriesView
            memories={memories}
            onToggleComplete={toggleComplete}
            onTogglePin={togglePin}
            onToggleFavorite={toggleFavorite}
            onArchive={handleArchive}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onAdd={(cat) => handleAddNew(cat)}
          />
        ) : tab === 'settings' ? (
          <SettingsView
            settings={settings}
            memories={memories}
            onUpdateSettings={updateSettings}
            onViewArchive={() => setShowArchive(true)}
          />
        ) : null}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-[#141720]/95 backdrop-blur-xl border-t border-white/8 flex items-center z-30 pb-safe">
        {[
          { key: 'home', icon: <Home size={20} />, label: 'Home' },
          { key: 'dashboard', icon: <BarChart3 size={20} />, label: 'Stats' },
          { key: 'search', icon: <Search size={20} />, label: 'Search' },
          { key: 'categories', icon: <Grid3X3 size={20} />, label: 'Categories' },
          { key: 'settings', icon: <Settings size={20} />, label: 'Settings' },
        ].map(({ key, icon, label }) => (
          <button
            key={key}
            onClick={() => { setTab(key as Tab); setShowArchive(false); }}
            className={`flex-1 flex flex-col items-center gap-1 py-3 transition-all duration-150
              ${tab === key && !showArchive
                ? 'text-[#E8A33D]'
                : 'text-white/35 hover:text-white/60'
              }`}
          >
            <div className={`transition-transform duration-150 ${tab === key && !showArchive ? 'scale-110' : ''}`}>
              {icon}
            </div>
            <span className="text-[10px] font-medium">{label}</span>
            {tab === key && !showArchive && (
              <div className="absolute bottom-1 w-1 h-1 rounded-full bg-[#E8A33D]" />
            )}
          </button>
        ))}
      </nav>

      {/* FAB */}
      <button
        onClick={() => handleAddNew()}
        className="fixed bottom-20 right-4 w-14 h-14 rounded-2xl shadow-lg shadow-[#E8A33D]/25 flex items-center justify-center text-black z-20 transition-all hover:scale-105 active:scale-95"
        style={{ background: 'linear-gradient(135deg, #E8A33D, #f59e0b)' }}
      >
        <Plus size={24} />
      </button>

      {/* Add/Edit Modal */}
      {showModal && (
        <AddEditModal
          memory={editMemory}
          defaultCategory={defaultCategory}
          onSave={handleAdd}
          onClose={() => { setShowModal(false); setEditMemory(undefined); }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl text-sm font-medium shadow-xl
          flex items-center gap-2 animate-slide-up
          ${toast.type === 'success'
            ? 'bg-emerald-500/90 text-white backdrop-blur-sm'
            : 'bg-rose-500/90 text-white backdrop-blur-sm'
          }`}
        >
          {toast.type === 'success' ? '✓' : '✕'} {toast.msg}
        </div>
      )}
    </div>
  );
}
