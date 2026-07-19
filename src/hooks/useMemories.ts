import { useState, useEffect, useCallback } from 'react';
import {
  Memory, Category, getAllMemories, addMemory, updateMemory,
  deleteMemory, searchMemories, getArchivedMemories, seedDemoData
} from '../db/database';

export function useMemories() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const all = await getAllMemories();
    setMemories(all.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }));
    setLoading(false);
  }, []);

  useEffect(() => {
    (async () => {
      await seedDemoData();
      await refresh();
    })();
  }, [refresh]);

  const add = useCallback(async (memory: Omit<Memory, 'id'>) => {
    await addMemory(memory);
    await refresh();
  }, [refresh]);

  const update = useCallback(async (memory: Memory) => {
    memory.updatedAt = new Date().toISOString();
    await updateMemory(memory);
    await refresh();
  }, [refresh]);

  const remove = useCallback(async (id: number) => {
    await deleteMemory(id);
    await refresh();
  }, [refresh]);

  const toggleComplete = useCallback(async (memory: Memory) => {
    const updated = {
      ...memory,
      isCompleted: !memory.isCompleted,
      completedAt: !memory.isCompleted ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    };
    await updateMemory(updated);
    await refresh();
  }, [refresh]);

  const togglePin = useCallback(async (memory: Memory) => {
    const updated = { ...memory, isPinned: !memory.isPinned, updatedAt: new Date().toISOString() };
    await updateMemory(updated);
    await refresh();
  }, [refresh]);

  const toggleFavorite = useCallback(async (memory: Memory) => {
    const updated = { ...memory, isFavorite: !memory.isFavorite, updatedAt: new Date().toISOString() };
    await updateMemory(updated);
    await refresh();
  }, [refresh]);

  const archive = useCallback(async (memory: Memory) => {
    const updated = { ...memory, isArchived: true, updatedAt: new Date().toISOString() };
    await updateMemory(updated);
    await refresh();
  }, [refresh]);

  const search = useCallback(async (query: string): Promise<Memory[]> => {
    return searchMemories(query);
  }, []);

  const getArchived = useCallback(async (): Promise<Memory[]> => {
    return getArchivedMemories();
  }, []);

  const byCategory = useCallback((cat: Category) => {
    return memories.filter(m => m.category === cat && !m.isArchived);
  }, [memories]);

  const todayMemories = memories.filter(m => {
    if (!m.reminderDate) return false;
    const today = new Date().toISOString().split('T')[0];
    return m.reminderDate === today && !m.isCompleted;
  });

  const overdueMemories = memories.filter(m => {
    if (!m.reminderDate || m.isCompleted) return false;
    const today = new Date().toISOString().split('T')[0];
    return m.reminderDate < today;
  });

  const pinnedMemories = memories.filter(m => m.isPinned);
  const completedMemories = memories.filter(m => m.isCompleted);
  const favoriteMemories = memories.filter(m => m.isFavorite);

  return {
    memories,
    loading,
    refresh,
    add,
    update,
    remove,
    toggleComplete,
    togglePin,
    toggleFavorite,
    archive,
    search,
    getArchived,
    byCategory,
    todayMemories,
    overdueMemories,
    pinnedMemories,
    completedMemories,
    favoriteMemories,
  };
}
