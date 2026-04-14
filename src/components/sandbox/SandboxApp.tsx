// src/components/sandbox/SandboxApp.tsx
import { useState, useCallback, useRef } from 'react';
import type { Persona, Attachment, Message } from './types';
import { useConversations } from './useConversations';
import { useAutoNaming } from './useAutoNaming';
import { Sidebar } from './Sidebar';
import { ChatArea } from './ChatArea';
import { NewChatModal } from './NewChatModal';
import { FocusGroupModal } from './FocusGroupModal';

// Load all persona JSONs at build time
const personaModules = import.meta.glob('/src/data/personas/*.json', { eager: true });
const ALL_PERSONAS: Persona[] = Object.values(personaModules).map((m: any) => m.default ?? m);

// Backspace-retype animation helper
async function animateTitle(
  from: string,
  to: string,
  setter: (t: string) => void,
): Promise<void> {
  // Erase character by character
  for (let i = from.length; i >= 0; i--) {
    setter(from.slice(0, i) + (i > 0 ? '|' : ''));
    await new Promise<void>(r => setTimeout(r, 30));
  }
  // Type in character by character
  for (let i = 0; i <= to.length; i++) {
    setter(to.slice(0, i) + (i < to.length ? '|' : ''));
    await new Promise<void>(r => setTimeout(r, 40));
  }
  setter(to);
}

export function SandboxApp() {
  const {
    conversations,
    activeConversation,
    activeId,
    setActiveId,
    createConversation,
    appendMessage,
    updateLastMessage,
    updateConversationMeta,
  } = useConversations();

  const [modal, setModal] = useState<'chat' | 'focus-group' | null>(null);
  const [displayTitle, setDisplayTitle] = useState('New conversation');
  const [isTyping, setIsTyping] = useState(false);
  const titleRef = useRef<string>('New conversation');
  const animatingRef = useRef(false);

  // Called by useAutoNaming when title is ready
  const handleTitleGenerated = useCallback(async (convId: string, title: string) => {
    if (convId !== activeId || animatingRef.current) return;
    animatingRef.current = true;
    const from = titleRef.current;
    titleRef.current = title;
    updateConversationMeta(convId, { title });
    await animateTitle(from, title, setDisplayTitle);
    animatingRef.current = false;
  }, [activeId, updateConversationMeta]);

  const handleDescriptionGenerated = useCallback((convId: string, description: string) => {
    updateConversationMeta(convId, { description });
  }, [updateConversationMeta]);

  useAutoNaming({
    conversation: activeConversation,
    onTitleGenerated: handleTitleGenerated,
    onDescriptionGenerated: handleDescriptionGenerated,
  });

  const switchToConversation = useCallback((id: string) => {
    setActiveId(id);
    const conv = conversations.find(c => c.id === id);
    const t = conv?.title ?? 'New conversation';
    titleRef.current = t;
    setDisplayTitle(t);
    setIsTyping(false);
  }, [conversations, setActiveId]);

  const handleStartChat = useCallback((personaId: string) => {
    createConversation('chat', [personaId]);
    setDisplayTitle('New conversation');
    titleRef.current = 'New conversation';
    setIsTyping(false);
    setModal(null);
  }, [createConversation]);

  const handleStartFocusGroup = useCallback((personaIds: string[]) => {
    createConversation('focus-group', personaIds);
    setDisplayTitle('New conversation');
    titleRef.current = 'New conversation';
    setIsTyping(false);
    setModal(null);
  }, [createConversation]);

  const handleSendMessage = useCallback(async (content: string, attachments: Attachment[]) => {
    if (!activeConversation) return;
    const convId = activeConversation.id;

    const userMessage: Message = { role: 'user', content, attachments };
    appendMessage(convId, userMessage);
    setIsTyping(true);

    // Build messages history for API (exclude the very last assistant message to avoid role mismatch)
    const historyMessages = [...activeConversation.messages, userMessage].map(m => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: convId,
          personaIds: activeConversation.personaIds,
          messages: historyMessages,
          attachments: attachments.map(a => ({ type: a.type, data: a.data })),
          mode: activeConversation.type === 'focus-group' ? 'focus-group' : 'chat',
        }),
      });

      if (!res.ok) {
        setIsTyping(false);
        return;
      }

      if (activeConversation.type === 'focus-group') {
        // Non-streaming: parse **[Name]**\n[text] segments
        const json = await res.json() as { content: string };
        setIsTyping(false);
        const segments = json.content.split(/(?=\*\*)/);
        for (const seg of segments) {
          const match = seg.match(/^\*\*(.+?)\*\*\s*\n([\s\S]+)/);
          if (match) {
            const personaName = match[1].trim();
            const text = match[2].trim();
            const persona = ALL_PERSONAS.find(p => p.identity.name === personaName);
            appendMessage(convId, {
              role: 'assistant',
              personaId: persona?.id,
              content: text,
            });
          }
        }
      } else {
        // SSE streaming
        const personaId = activeConversation.personaIds[0];
        appendMessage(convId, { role: 'assistant', personaId, content: '' });

        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data) as { text: string };
              accumulated += parsed.text;
              updateLastMessage(convId, accumulated);
            } catch {
              // skip malformed chunk
            }
          }
        }
        setIsTyping(false);
      }
    } catch {
      setIsTyping(false);
    }
  }, [activeConversation, appendMessage, updateLastMessage]);

  const handleTitleChange = useCallback((title: string) => {
    if (!activeConversation) return;
    titleRef.current = title;
    setDisplayTitle(title);
    updateConversationMeta(activeConversation.id, { title });
  }, [activeConversation, updateConversationMeta]);

  return (
    <div style={{
      height: '100vh', display: 'flex', flexDirection: 'column' as const,
      fontFamily: "'IBM Plex Sans', sans-serif", background: '#fff', overflow: 'hidden',
    }}>
      {/* Topbar */}
      <div style={{
        height: 48, borderBottom: '1px solid rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', padding: '0 20px', gap: 16, flexShrink: 0,
      }}>
        <a
          href="/tools"
          style={{ fontSize: 13, color: 'rgba(0,0,0,0.5)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}
        >
          ← Back to Magic
        </a>
        <div style={{ width: 1, height: 16, background: 'rgba(0,0,0,0.1)' }} />
        <div style={{ fontSize: 14, fontWeight: 600 }}>
          <span style={{ color: '#E4002B' }}>Synthetic Personas</span>{' '}Sandbox
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.3)', fontFamily: 'monospace' }}>
          / tools / sandbox
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          personas={ALL_PERSONAS}
          onSelect={switchToConversation}
          onNewChat={() => setModal('chat')}
          onNewFocusGroup={() => setModal('focus-group')}
        />

        {activeConversation ? (
          <ChatArea
            conversation={activeConversation}
            personas={ALL_PERSONAS}
            title={displayTitle}
            isTyping={isTyping}
            onSendMessage={handleSendMessage}
            onTitleChange={handleTitleChange}
          />
        ) : (
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'rgba(0,0,0,0.3)', fontSize: 14,
          }}>
            Select a conversation or start a new one
          </div>
        )}
      </div>

      {modal === 'chat' && (
        <NewChatModal
          personas={ALL_PERSONAS}
          onStart={handleStartChat}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'focus-group' && (
        <FocusGroupModal
          personas={ALL_PERSONAS}
          onStart={handleStartFocusGroup}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
