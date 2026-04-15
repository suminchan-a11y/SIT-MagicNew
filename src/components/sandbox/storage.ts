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
  try {
    localStorage.setItem(KEY, JSON.stringify(pruned));
  } catch {
    // localStorage full — drop oldest conversations until it fits
    let trimmed = pruned;
    while (trimmed.length > 0) {
      trimmed = trimmed.slice(0, trimmed.length - 1);
      try {
        localStorage.setItem(KEY, JSON.stringify(trimmed));
        return;
      } catch {
        continue;
      }
    }
  }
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
  // Return the in-memory array, not a re-read from localStorage,
  // so the caller always gets the full up-to-date list even if storage trimmed it.
  return all.slice(0, 50);
}

export function deleteConversation(id: string): Conversation[] {
  const all = loadConversations().filter(c => c.id !== id);
  saveConversations(all);
  return all;
}
