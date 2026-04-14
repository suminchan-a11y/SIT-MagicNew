// src/components/sandbox/useConversations.ts
import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Conversation, Message } from './types';
import { loadConversations, upsertConversation, deleteConversation } from './storage';

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    setConversations(loadConversations());
  }, []);

  const activeConversation = conversations.find(c => c.id === activeId) ?? null;

  const createConversation = useCallback((
    type: 'chat' | 'focus-group',
    personaIds: string[]
  ): Conversation => {
    const conv: Conversation = {
      id: uuidv4(),
      type,
      personaIds,
      title: 'New conversation',
      description: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
    };
    const next = upsertConversation(conv);
    setConversations(next);
    setActiveId(conv.id);
    return conv;
  }, []);

  const appendMessage = useCallback((convId: string, message: Message) => {
    setConversations(prev => {
      const conv = prev.find(c => c.id === convId);
      if (!conv) return prev;
      const updated = { ...conv, messages: [...conv.messages, message], updatedAt: Date.now() };
      return upsertConversation(updated);
    });
  }, []);

  const updateLastMessage = useCallback((convId: string, content: string) => {
    setConversations(prev => {
      const conv = prev.find(c => c.id === convId);
      if (!conv || conv.messages.length === 0) return prev;
      const messages = [...conv.messages];
      messages[messages.length - 1] = { ...messages[messages.length - 1], content };
      const updated = { ...conv, messages, updatedAt: Date.now() };
      return upsertConversation(updated);
    });
  }, []);

  const updateConversationMeta = useCallback((convId: string, patch: Partial<Pick<Conversation, 'title' | 'description'>>) => {
    setConversations(prev => {
      const conv = prev.find(c => c.id === convId);
      if (!conv) return prev;
      const updated = { ...conv, ...patch, updatedAt: Date.now() };
      return upsertConversation(updated);
    });
  }, []);

  const removeConversation = useCallback((convId: string) => {
    setConversations(deleteConversation(convId));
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
