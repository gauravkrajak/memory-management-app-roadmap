import { openDB, DBSchema, IDBPDatabase } from 'idb';

export type Category = 'Personal' | 'Work' | 'Finance' | 'Coding' | 'Health' | 'Documents' | 'Ideas' | 'Goals';
export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type RepeatType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type MemoryType = 'note' | 'task' | 'reminder' | 'goal' | 'document';

export interface Memory {
  id?: number;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  type: MemoryType;
  tags: string[];
  reminderDate?: string;
  reminderTime?: string;
  repeat: RepeatType;
  isPinned: boolean;
  isCompleted: boolean;
  isArchived: boolean;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  color?: string;
  checklist?: ChecklistItem[];
  attachments?: string[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface AppSettings {
  id?: number;
  theme: 'dark' | 'light' | 'auto';
  accentColor: string;
  notificationsEnabled: boolean;
  name: string;
  avatar?: string;
  defaultCategory: Category;
  defaultPriority: Priority;
  showCompletedTasks: boolean;
  compactView: boolean;
}

interface SecondBrainDB extends DBSchema {
  memories: {
    key: number;
    value: Memory;
    indexes: {
      'by-category': string;
      'by-priority': string;
      'by-createdAt': string;
      'by-isCompleted': number;
      'by-isArchived': number;
      'by-type': string;
    };
  };
  settings: {
    key: number;
    value: AppSettings;
  };
}

let db: IDBPDatabase<SecondBrainDB>;

export async function getDB(): Promise<IDBPDatabase<SecondBrainDB>> {
  if (db) return db;
  db = await openDB<SecondBrainDB>('second-brain-db', 1, {
    upgrade(database) {
      const memoriesStore = database.createObjectStore('memories', {
        keyPath: 'id',
        autoIncrement: true,
      });
      memoriesStore.createIndex('by-category', 'category');
      memoriesStore.createIndex('by-priority', 'priority');
      memoriesStore.createIndex('by-createdAt', 'createdAt');
      memoriesStore.createIndex('by-isCompleted', 'isCompleted');
      memoriesStore.createIndex('by-isArchived', 'isArchived');
      memoriesStore.createIndex('by-type', 'type');

      database.createObjectStore('settings', {
        keyPath: 'id',
        autoIncrement: true,
      });
    },
  });
  return db;
}

// Memory CRUD
export async function addMemory(memory: Omit<Memory, 'id'>): Promise<number> {
  const database = await getDB();
  return database.add('memories', memory as Memory);
}

export async function updateMemory(memory: Memory): Promise<void> {
  const database = await getDB();
  await database.put('memories', memory);
}

export async function deleteMemory(id: number): Promise<void> {
  const database = await getDB();
  await database.delete('memories', id);
}

export async function getMemory(id: number): Promise<Memory | undefined> {
  const database = await getDB();
  return database.get('memories', id);
}

export async function getAllMemories(): Promise<Memory[]> {
  const database = await getDB();
  const all = await database.getAll('memories');
  return all.filter(m => !m.isArchived);
}

export async function getArchivedMemories(): Promise<Memory[]> {
  const database = await getDB();
  const all = await database.getAll('memories');
  return all.filter(m => m.isArchived);
}

export async function getMemoriesByCategory(category: Category): Promise<Memory[]> {
  const database = await getDB();
  return database.getAllFromIndex('memories', 'by-category', category);
}

export async function searchMemories(query: string): Promise<Memory[]> {
  const database = await getDB();
  const all = await database.getAll('memories');
  const q = query.toLowerCase();
  return all.filter(m =>
    m.title.toLowerCase().includes(q) ||
    m.description.toLowerCase().includes(q) ||
    m.tags.some(t => t.toLowerCase().includes(q)) ||
    m.category.toLowerCase().includes(q)
  );
}

// Settings
export async function getSettings(): Promise<AppSettings> {
  const database = await getDB();
  const all = await database.getAll('settings');
  if (all.length > 0) return all[0];
  const defaultSettings: AppSettings = {
    theme: 'dark',
    accentColor: '#E8A33D',
    notificationsEnabled: true,
    name: 'Boss',
    defaultCategory: 'Personal',
    defaultPriority: 'Medium',
    showCompletedTasks: true,
    compactView: false,
  };
  await database.add('settings', defaultSettings as AppSettings);
  const fresh = await database.getAll('settings');
  return fresh[0];
}

export async function updateSettings(settings: AppSettings): Promise<void> {
  const database = await getDB();
  await database.put('settings', settings);
}

// Seed demo data
export async function seedDemoData(): Promise<void> {
  const database = await getDB();
  const count = await database.count('memories');
  if (count > 0) return;

  const now = new Date();
  const demos: Omit<Memory, 'id'>[] = [
    {
      title: 'Build Second Brain MVP',
      description: 'Complete the MVP with all core features — notes, tasks, reminders, categories, dashboard, and search.',
      category: 'Coding',
      priority: 'Urgent',
      type: 'goal',
      tags: ['project', 'coding', 'career'],
      reminderDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      reminderTime: '10:00',
      repeat: 'none',
      isPinned: true,
      isCompleted: false,
      isArchived: false,
      isFavorite: true,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      color: '#6366f1',
      checklist: [
        { id: '1', text: 'Setup project structure', done: true },
        { id: '2', text: 'Create database layer (IndexedDB)', done: true },
        { id: '3', text: 'Build Home screen', done: false },
        { id: '4', text: 'Add Memory form', done: false },
        { id: '5', text: 'Dashboard analytics', done: false },
      ],
    },
    {
      title: 'Passport renewal documents',
      description: 'Collect Form 1 from post office, attach 2 passport photos, carry Aadhaar card original + copy.',
      category: 'Documents',
      priority: 'High',
      type: 'task',
      tags: ['passport', 'documents', 'government'],
      reminderDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      reminderTime: '09:00',
      repeat: 'none',
      isPinned: false,
      isCompleted: false,
      isArchived: false,
      isFavorite: false,
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now.toISOString(),
      color: '#f59e0b',
    },
    {
      title: 'Monthly SIP Investment',
      description: '₹5,000 SIP on 5th of every month. Axis Bluechip Fund + Mirae Asset Large Cap.',
      category: 'Finance',
      priority: 'High',
      type: 'reminder',
      tags: ['investment', 'sip', 'mutual-fund'],
      reminderDate: new Date(now.getFullYear(), now.getMonth(), 5).toISOString().split('T')[0],
      reminderTime: '08:00',
      repeat: 'monthly',
      isPinned: true,
      isCompleted: false,
      isArchived: false,
      isFavorite: true,
      createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now.toISOString(),
      color: '#10b981',
    },
    {
      title: 'Morning workout routine',
      description: '30 min run + 20 min yoga every morning at 6 AM. Stay consistent for 30 days.',
      category: 'Health',
      priority: 'Medium',
      type: 'task',
      tags: ['fitness', 'health', 'routine'],
      reminderDate: new Date().toISOString().split('T')[0],
      reminderTime: '06:00',
      repeat: 'daily',
      isPinned: false,
      isCompleted: false,
      isArchived: false,
      isFavorite: false,
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now.toISOString(),
      color: '#ef4444',
    },
    {
      title: 'React useCallback vs useMemo',
      description: 'useCallback memoizes a function, useMemo memoizes a value. Both prevent unnecessary re-renders.',
      category: 'Coding',
      priority: 'Low',
      type: 'note',
      tags: ['react', 'hooks', 'performance'],
      repeat: 'none',
      isPinned: false,
      isCompleted: false,
      isArchived: false,
      isFavorite: false,
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now.toISOString(),
      color: '#8b5cf6',
    },
    {
      title: 'Grocery Shopping',
      description: 'Milk, bread, eggs, vegetables, fruits, rice, dal, cooking oil',
      category: 'Personal',
      priority: 'Medium',
      type: 'task',
      tags: ['grocery', 'shopping'],
      reminderDate: new Date().toISOString().split('T')[0],
      reminderTime: '18:00',
      repeat: 'none',
      isPinned: false,
      isCompleted: true,
      isArchived: false,
      isFavorite: false,
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now.toISOString(),
      completedAt: now.toISOString(),
      color: '#06b6d4',
    },
  ];

  for (const demo of demos) {
    await database.add('memories', demo as Memory);
  }
}
