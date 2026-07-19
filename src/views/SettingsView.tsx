import React, { useState } from 'react';
import { AppSettings, Memory } from '../db/database';
import {
  Moon, Sun, Monitor, Bell, BellOff, Download, Archive,
  ChevronRight, User, Palette, Database, Info, Heart, Shield,
  CheckCircle2
} from 'lucide-react';

interface Props {
  settings: AppSettings;
  memories: Memory[];
  onUpdateSettings: (s: Partial<AppSettings>) => void;
  onViewArchive: () => void;
}

const ACCENT_COLORS = [
  { value: '#E8A33D', name: 'Amber' },
  { value: '#6366f1', name: 'Indigo' },
  { value: '#8b5cf6', name: 'Violet' },
  { value: '#ec4899', name: 'Pink' },
  { value: '#10b981', name: 'Emerald' },
  { value: '#06b6d4', name: 'Cyan' },
  { value: '#f59e0b', name: 'Yellow' },
  { value: '#ef4444', name: 'Red' },
];

export function SettingsView({ settings, memories, onUpdateSettings, onViewArchive }: Props) {
  const [nameEdit, setNameEdit] = useState(false);
  const [nameValue, setNameValue] = useState(settings.name);
  const [saved, setSaved] = useState(false);

  const showSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleNameSave = () => {
    if (nameValue.trim()) {
      onUpdateSettings({ name: nameValue.trim() });
      setNameEdit(false);
      showSaved();
    }
  };

  const exportData = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      memories,
      settings,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `second-brain-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalMemories = memories.length;
  const completedMemories = memories.filter(m => m.isCompleted).length;
  const storageEst = Math.round(JSON.stringify(memories).length / 1024);

  return (
    <div className="pb-6 space-y-6">
      {/* Header */}
      <div className="px-4 pt-5">
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-xs text-white/40 mt-0.5">Personalize your Second Brain</p>
      </div>

      {/* Profile */}
      <div className="mx-4 bg-[#1B1E27] border border-white/8 rounded-2xl overflow-hidden">
        <div className="p-4 flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold text-white flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${settings.accentColor}80, ${settings.accentColor}30)` }}
          >
            {settings.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            {nameEdit ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={nameValue}
                  onChange={e => setNameValue(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleNameSave()}
                  autoFocus
                  className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-1.5 text-white text-sm focus:outline-none"
                />
                <button
                  onClick={handleNameSave}
                  className="text-xs px-2 py-1.5 bg-[#E8A33D] text-black rounded-xl font-medium"
                >
                  Save
                </button>
              </div>
            ) : (
              <>
                <p className="font-bold text-white">{settings.name}</p>
                <p className="text-xs text-white/40 mt-0.5">
                  {totalMemories} memories · {completedMemories} completed
                </p>
              </>
            )}
          </div>
          {!nameEdit && (
            <button
              onClick={() => setNameEdit(true)}
              className="text-white/40 hover:text-white/70 transition-colors p-2"
            >
              <User size={15} />
            </button>
          )}
        </div>
        {saved && (
          <div className="px-4 pb-3 flex items-center gap-2 text-emerald-400 text-xs">
            <CheckCircle2 size={12} />
            Saved successfully
          </div>
        )}
      </div>

      {/* Appearance */}
      <div className="mx-4 bg-[#1B1E27] border border-white/8 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/6">
          <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide flex items-center gap-2">
            <Palette size={12} />
            Appearance
          </h3>
        </div>

        {/* Theme */}
        <div className="p-4">
          <p className="text-sm font-medium text-white/80 mb-3">Theme</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'dark', label: 'Dark', icon: <Moon size={16} /> },
              { key: 'light', label: 'Light', icon: <Sun size={16} /> },
              { key: 'auto', label: 'Auto', icon: <Monitor size={16} /> },
            ].map(({ key, label, icon }) => (
              <button
                key={key}
                onClick={() => { onUpdateSettings({ theme: key as AppSettings['theme'] }); showSaved(); }}
                className={`flex flex-col items-center gap-2 py-3 rounded-xl border transition-all
                  ${settings.theme === key
                    ? 'border-white/30 bg-white/15 text-white'
                    : 'border-white/10 bg-white/5 text-white/50 hover:text-white/70'
                  }`}
              >
                {icon}
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Accent Color */}
        <div className="px-4 pb-4">
          <p className="text-sm font-medium text-white/80 mb-3">Accent Color</p>
          <div className="flex gap-3 flex-wrap">
            {ACCENT_COLORS.map(c => (
              <button
                key={c.value}
                onClick={() => { onUpdateSettings({ accentColor: c.value }); showSaved(); }}
                className={`relative w-8 h-8 rounded-full transition-all hover:scale-110
                  ${settings.accentColor === c.value ? 'ring-2 ring-white ring-offset-2 ring-offset-[#1B1E27] scale-110' : ''}`}
                style={{ background: c.value }}
                title={c.name}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="mx-4 bg-[#1B1E27] border border-white/8 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/6">
          <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide flex items-center gap-2">
            <Shield size={12} />
            Preferences
          </h3>
        </div>

        <ToggleRow
          icon={settings.notificationsEnabled ? <Bell size={16} className="text-[#E8A33D]" /> : <BellOff size={16} className="text-white/40" />}
          label="Notifications"
          sub="Browser notifications for reminders"
          value={settings.notificationsEnabled}
          onChange={v => { onUpdateSettings({ notificationsEnabled: v }); showSaved(); }}
        />

        <ToggleRow
          icon={<CheckCircle2 size={16} className="text-emerald-400" />}
          label="Show Completed Tasks"
          sub="Display completed items in lists"
          value={settings.showCompletedTasks}
          onChange={v => { onUpdateSettings({ showCompletedTasks: v }); showSaved(); }}
        />

        <ToggleRow
          icon={<Monitor size={16} className="text-sky-400" />}
          label="Compact View"
          sub="Smaller cards with less padding"
          value={settings.compactView}
          onChange={v => { onUpdateSettings({ compactView: v }); showSaved(); }}
          last
        />
      </div>

      {/* Data */}
      <div className="mx-4 bg-[#1B1E27] border border-white/8 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/6">
          <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide flex items-center gap-2">
            <Database size={12} />
            Data & Storage
          </h3>
        </div>

        <div className="p-4 border-b border-white/6">
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <div className="text-xl font-bold text-white">{totalMemories}</div>
              <div className="text-[10px] text-white/40">Memories</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-emerald-400">{completedMemories}</div>
              <div className="text-[10px] text-white/40">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-sky-400">~{storageEst}KB</div>
              <div className="text-[10px] text-white/40">Storage</div>
            </div>
          </div>
        </div>

        <ActionRow
          icon={<Download size={15} className="text-sky-400" />}
          label="Export Data"
          sub="Download as JSON backup"
          onClick={exportData}
        />

        <ActionRow
          icon={<Archive size={15} className="text-amber-400" />}
          label="View Archive"
          sub="Archived memories"
          onClick={onViewArchive}
        />
      </div>

      {/* About */}
      <div className="mx-4 bg-[#1B1E27] border border-white/8 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/6">
          <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide flex items-center gap-2">
            <Info size={12} />
            About
          </h3>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E8A33D]/20 flex items-center justify-center text-xl">🧠</div>
            <div>
              <p className="text-sm font-bold text-white">Second Brain</p>
              <p className="text-xs text-white/40">v1.0.0 — Remember Everything</p>
            </div>
          </div>
          <p className="text-xs text-white/35 leading-relaxed">
            Your personal operating system for memories, tasks, reminders, goals and documents.
            All data is stored locally on your device — completely private.
          </p>
          <div className="flex items-center gap-1.5 text-xs text-white/30">
            <Heart size={11} className="text-rose-400" />
            <span>Built with React + TypeScript + IndexedDB</span>
          </div>
        </div>
      </div>

      {/* Roadmap */}
      <div className="mx-4 bg-gradient-to-br from-[#E8A33D]/10 to-violet-500/10 border border-[#E8A33D]/20 rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-[#E8A33D] mb-3">🗺️ Roadmap</h3>
        <div className="space-y-2">
          {[
            { phase: 'Phase 1', label: 'MVP — Core features', done: true },
            { phase: 'Phase 2', label: 'Calendar, Expense Tracker, Voice Notes', done: false },
            { phase: 'Phase 3', label: 'Firebase sync, Cloud backup', done: false },
            { phase: 'Phase 4', label: 'AI — Smart suggestions & insights', done: false },
          ].map(item => (
            <div key={item.phase} className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0
                ${item.done ? 'bg-emerald-500' : 'bg-white/10'}`}>
                {item.done ? <CheckCircle2 size={12} className="text-white" /> : <div className="w-1.5 h-1.5 rounded-full bg-white/30" />}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-wide">{item.phase}</span>
                <p className={`text-xs ${item.done ? 'text-white/70' : 'text-white/40'}`}>{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ToggleRow({ icon, label, sub, value, onChange, last }: {
  icon: React.ReactNode; label: string; sub: string; value: boolean; onChange: (v: boolean) => void; last?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 p-4 ${last ? '' : 'border-b border-white/6'}`}>
      <div className="flex-shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white/80">{label}</p>
        <p className="text-xs text-white/35">{sub}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-all duration-200 flex-shrink-0
          ${value ? 'bg-[#E8A33D]' : 'bg-white/15'}`}
      >
        <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200
          ${value ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );
}

function ActionRow({ icon, label, sub, onClick }: {
  icon: React.ReactNode; label: string; sub: string; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 p-4 w-full border-b border-white/6 last:border-0 hover:bg-white/5 transition-colors text-left"
    >
      <div className="flex-shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white/80">{label}</p>
        <p className="text-xs text-white/35">{sub}</p>
      </div>
      <ChevronRight size={15} className="text-white/25 flex-shrink-0" />
    </button>
  );
}
