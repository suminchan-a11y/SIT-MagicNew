import { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Conversation, Message } from './types';
import { loadConversations, saveConversations } from './storage';

export function useConversations() {
  // Lazy initializer: loads from localStorage synchronously on mount (no useEffect needed)
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(null);
  // Skip the save triggered by the initial load (data already came from localStorage)
  const skipNextSave = useRef(true);

  useEffect(() => {
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    saveConversations(conversations);
  }, [conversations]);

  const activeConversation = conversations.find(c => c.id === activeId) ?? null;

  const createConversation = useCallback((
    type: 'chat' | 'focus-group',
    personaIds: string[]
  ): Conversation => {
    const conv: Conversation = {
      id: uuidv4(), type, personaIds,
      title: 'New conversation', description: '',
      createdAt: Date.now(), updatedAt: Date.now(),
      messages: [],
    };
    setConversations(prev => [conv, ...prev]);
    setActiveId(conv.id);
    return conv;
  }, []);

  const appendMessage = useCallback((convId: string, message: Message) => {
    setConversations(prev => {
      const idx = prev.findIndex(c => c.id === convId);
      if (idx < 0) return prev;
      const conv = prev[idx];
      const updated = { ...conv, messages: [...conv.messages, message], updatedAt: Date.now() };
      return prev.map((c, i) => i === idx ? updated : c);
    });
  }, []);

  const updateLastMessage = useCallback((convId: string, content: string) => {
    setConversations(prev => {
      const idx = prev.findIndex(c => c.id === convId);
      if (idx < 0) return prev;
      const conv = prev[idx];
      if (conv.messages.length === 0) return prev;
      const messages = [...conv.messages];
      messages[messages.length - 1] = { ...messages[messages.length - 1], content };
      return prev.map((c, i) => i === idx ? { ...conv, messages, updatedAt: Date.now() } : c);
    });
  }, []);

  const updateConversationMeta = useCallback((convId: string, patch: Partial<Pick<Conversation, 'title' | 'description'>>) => {
    setConversations(prev => {
      const idx = prev.findIndex(c => c.id === convId);
      if (idx < 0) return prev;
      const conv = prev[idx];
      const updated = { ...conv, ...patch, updatedAt: Date.now() };
      return prev.map((c, i) => i === idx ? updated : c);
    });
  }, []);

  const removeConversation = useCallback((convId: string) => {
    setConversations(prev => prev.filter(c => c.id !== convId));
    setActiveId(prev => (prev === convId ? null : prev));
  }, []);

  return {
    conversations,
    activeConversation,
    activeId,
    setActiveId,
    createConversation,
    appendMessage,
    updateLastMessage,
    updateConversationMeta,
    removeConversation,
  };
}
