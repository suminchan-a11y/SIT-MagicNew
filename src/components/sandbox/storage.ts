// src/components/sandbox/storage.ts
import type { Conversation } from './types';

const KEY = 'sandbox_conversations';
const MAX = 50;

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Conversation[]) : [];
  } catch {
    return [];
  }
}

export function saveConversations(convs: Conversation[]): void {
  // Keep most recent MAX, sorted by updatedAt desc
  const pruned = [...convs]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX);
  localStorage.setItem(KEY, JSON.stringify(pruned));
}

export function upsertConversation(conv: Conversation): Conversation[] {
  const all = loadConversations();
  const idx = all.findIndex(c => c.id === conv.id);
  if (idx >= 0) {
    all[idx] = conv;
  } else {
    all.unshift(conv);
  }
  saveConversations(all);
  return loadConversations();
}

export function deleteConversation(id: string): Conversation[] {
  const all = loadConversations().filter(c => c.id !== id);
  saveConversations(all);
  return all;
}
