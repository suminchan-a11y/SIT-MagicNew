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

function MCPModal({ onClose }: { onClose: () => void }) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://your-domain';
  const personasUrl = `${origin}/docs/tools/personas/index.md`;

  const copyText = (text: string) => navigator.clipboard?.writeText(text);
  const copyKeyDown = (text: string) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copyText(text); }
  };

  const block = (content: string) => ({
    background: '#f5f5f5',
    borderRadius: 8,
    padding: '12px 14px',
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 12,
    color: '#1a1a1a',
    lineHeight: 1.6,
    whiteSpace: 'pre' as const,
    overflowX: 'auto' as const,
    cursor: 'pointer' as const,
    position: 'relative' as const,
  });

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 16, width: 560, maxHeight: '82vh',
          overflowY: 'auto', padding: '32px 32px 28px',
          boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: 'var(--text-brand)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 6 }}>MCP</div>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Using Personas in Your Agent</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: 'rgba(0,0,0,0.3)', lineHeight: 1, padding: 0, marginTop: 2 }}>×</button>
        </div>

        <p style={{ fontSize: 13, color: 'rgba(0,0,0,0.5)', lineHeight: 1.6, marginBottom: 28 }}>
          Each persona is a plain markdown file your agent can fetch and use as context. No special server needed — point your agent at the doc and prompt from there.
        </p>

        {/* Step 1 */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: 'rgba(0,0,0,0.35)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>01 — Load the catalogue</div>
          <p style={{ fontSize: 13, color: 'rgba(0,0,0,0.55)', marginBottom: 10, lineHeight: 1.6 }}>
            Fetch the personas index to see all available archetypes:
          </p>
          <div title="Click to copy" role="button" tabIndex={0} onClick={() => copyText(personasUrl)} onKeyDown={copyKeyDown(personasUrl)} style={block(personasUrl)}>
            {personasUrl}
          </div>
        </div>

        {/* Step 2 */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: 'rgba(0,0,0,0.35)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>02 — Claude Code config</div>
          <p style={{ fontSize: 13, color: 'rgba(0,0,0,0.55)', marginBottom: 10, lineHeight: 1.6 }}>
            Add SIT Magic as an MCP server in your <code style={{ fontFamily: 'monospace', background: '#f0f0f0', padding: '1px 5px', borderRadius: 3 }}>.claude/settings.json</code>:
          </p>
          <div
            title="Click to copy"
            role="button"
            tabIndex={0}
            onClick={() => copyText(`{\n  "mcpServers": {\n    "sit-magic": {\n      "type": "http",\n      "url": "${origin}/mcp"\n    }\n  }\n}`)}
            onKeyDown={copyKeyDown(`{\n  "mcpServers": {\n    "sit-magic": {\n      "type": "http",\n      "url": "${origin}/mcp"\n    }\n  }\n}`)}
            style={block('')}
          >{`{
  "mcpServers": {
    "sit-magic": {
      "type": "http",
      "url": "${origin}/mcp"
    }
  }
}`}</div>
        </div>

        {/* Step 3 */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: 'rgba(0,0,0,0.35)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>03 — Example prompts</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: 'Test copy with one persona', code: `Fetch ${origin}/docs/tools/personas/cet-1.md\nThen evaluate this headline from CET-1's perspective:\n"[your headline]"` },
              { label: 'Simulate a focus group', code: `Fetch ${origin}/docs/tools/personas/index.md\nSelect 3 relevant personas and give one response\nper persona on: "[your copy or design decision]"` },
            ].map(({ label, code }) => (
              <div key={label}>
                <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)', marginBottom: 5 }}>{label}</div>
                <div title="Click to copy" role="button" tabIndex={0} onClick={() => copyText(code)} onKeyDown={copyKeyDown(code)} style={block(code)}>{code}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <a href="/docs/tools/personas/index.md" target="_blank" rel="noopener" style={{ fontSize: 12, color: 'var(--text-brand)', fontFamily: "'IBM Plex Mono', monospace", textDecoration: 'none' }}>
            → Full persona catalogue
          </a>
          <span style={{ fontSize: 11, color: 'rgba(0,0,0,0.25)', fontFamily: "'IBM Plex Mono', monospace" }}>click code blocks to copy</span>
        </div>
      </div>
    </div>
  );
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
  const [showMCP, setShowMCP] = useState(false);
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
        appendMessage(convId, { role: 'assistant', content: 'Something went wrong — please try again.' });
        return;
      }

      if (activeConversation.type === 'focus-group') {
        // Non-streaming: parse **[Name]**\n[text] segments
        const json = await res.json() as { content?: string; error?: string };
        setIsTyping(false);

        if (!json.content) {
          appendMessage(convId, { role: 'assistant', content: 'The focus group did not respond. Please try again.' });
          return;
        }

        const segments = json.content.split(/(?=\*\*)/);
        let parsed = 0;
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
            parsed++;
          }
        }
        // Fallback: if no **Name** format found, show raw content
        if (parsed === 0) {
          appendMessage(convId, { role: 'assistant', content: json.content });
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
      appendMessage(convId, { role: 'assistant', content: 'Network error — please check your connection and try again.' });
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
          href="/"
          style={{ fontSize: 13, color: 'rgba(0,0,0,0.5)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}
        >
          ← Back to Magic
        </a>
        <div style={{ width: 1, height: 16, background: 'rgba(0,0,0,0.1)' }} />
        <div style={{ fontSize: 14, fontWeight: 600 }}>
          <span style={{ color: 'var(--text-brand)' }}>Synthetic Personas</span>{' '}Sandbox
        </div>
        <div style={{ flex: 1 }} />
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
      {showMCP && <MCPModal onClose={() => setShowMCP(false)} />}
    </div>
  );
}
