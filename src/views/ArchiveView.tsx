import { useState, useEffect } from 'react';
import { Memory } from '../db/database';
import { MemoryCard } from '../components/shared/MemoryCard';
import { Archive, ArrowLeft } from 'lucide-react';

interface Props {
  getArchived: () => Promise<Memory[]>;
  onToggleComplete: (m: Memory) => void;
  onTogglePin: (m: Memory) => void;
  onToggleFavorite: (m: Memory) => void;
  onArchive: (m: Memory) => void;
  onDelete: (id: number) => void;
  onEdit: (m: Memory) => void;
  onRestore: (m: Memory) => void;
  onBack: () => void;
}

export function ArchiveView({ getArchived, onToggleComplete, onTogglePin, onToggleFavorite, onDelete, onEdit, onRestore, onBack }: Props) {
  const [archived, setArchived] = useState<Memory[]>([]);

  useEffect(() => {
    getArchived().then(setArchived);
  }, [getArchived]);

  return (
    <div className="pb-6">
      <div className="px-4 pt-5 mb-5">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white/50 hover:text-white/80 text-xs mb-4 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Settings
        </button>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Archive size={18} className="text-amber-400" />
          Archive
        </h1>
        <p className="text-xs text-white/40 mt-0.5">{archived.length} archived memories</p>
      </div>

      <div className="px-4 space-y-2.5">
        {archived.length === 0 ? (
          <div className="py-16 flex flex-col items-center gap-3">
            <div className="text-4xl">📦</div>
            <p className="text-white/40 text-sm">Archive is empty</p>
            <p className="text-white/25 text-xs">Archived memories appear here</p>
          </div>
        ) : (
          archived.map(m => (
            <div key={m.id} className="relative">
              <MemoryCard
                memory={m}
                onToggleComplete={onToggleComplete}
                onTogglePin={onTogglePin}
                onToggleFavorite={onToggleFavorite}
                onArchive={onRestore}
                onDelete={onDelete}
                onEdit={onEdit}
              />
              <button
                onClick={() => onRestore({ ...m, isArchived: false })}
                className="absolute top-3 left-3 text-[10px] px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
              >
                Restore
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
