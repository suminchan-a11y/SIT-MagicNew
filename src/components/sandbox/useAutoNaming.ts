// src/components/sandbox/useAutoNaming.ts
import { useEffect, useRef } from 'react';
import type { Conversation } from './types';

interface Options {
  conversation: Conversation | null;
  onTitleGenerated: (convId: string, title: string) => void;
  onDescriptionGenerated: (convId: string, description: string) => void;
}

export function useAutoNaming({ conversation, onTitleGenerated, onDescriptionGenerated }: Options) {
  const titleGeneratedFor = useRef<Set<string>>(new Set());
  const descGeneratedFor = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!conversation) return;

    const userMessages = conversation.messages.filter(m => m.role === 'user');
    const key = conversation.id;

    if (userMessages.length >= 2 && !titleGeneratedFor.current.has(key) && conversation.title === 'New conversation') {
      titleGeneratedFor.current.add(key);
      const messagesForApi = conversation.messages.slice(0, 6).map(m => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content : '',
      }));
      fetch('/api/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messagesForApi, type: 'title' }),
      })
        .then(r => r.json())
        .then((data: { text: string }) => onTitleGenerated(key, data.text))
        .catch(() => { /* silent */ });
    }

    if (userMessages.length >= 4 && !descGeneratedFor.current.has(key) && !conversation.description) {
      descGeneratedFor.current.add(key);
      const messagesForApi = conversation.messages.slice(0, 12).map(m => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content : '',
      }));
      fetch('/api/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messagesForApi, type: 'description' }),
      })
        .then(r => r.json())
        .then((data: { text: string }) => onDescriptionGenerated(key, data.text))
        .catch(() => { /* silent */ });
    }
  }, [conversation?.messages.length, conversation?.id]);
}
