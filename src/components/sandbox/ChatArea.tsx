// src/components/sandbox/ChatArea.tsx
import { useState, useRef, useEffect, useCallback } from 'react';
import type { Conversation, Persona, Message, Attachment } from './types';
import { COLOR_MAP } from './types';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { GroupInfoDialog } from './GroupInfoDialog';

interface Props {
  conversation: Conversation;
  personas: Persona[];
  title: string;            // display title (may be mid-animation)
  isTyping: boolean;
  onSendMessage: (content: string, attachments: Attachment[]) => void;
  onTitleChange: (title: string) => void;
}

function PersonaAvatar({ persona, size = 28 }: { persona: Persona; size?: number }) {
  const colors = COLOR_MAP[persona.colorKey];
  return (
    <div style={{
      width: size, height: size, borderRadius: Math.round(size * 0.35),
      background: colors.bg, color: colors.text,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: Math.round(size * 0.33), fontWeight: 700,
    }}>
      {persona.initials}
    </div>
  );
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function ChatArea({ conversation, personas, title, isTyping, onSendMessage, onTitleChange }: Props) {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [figmaUrl, setFigmaUrl] = useState('');
  const [showFigmaInput, setShowFigmaInput] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const members = personas.filter(p => conversation.personaIds.includes(p.id));

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.messages.length, isTyping]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(
      f => f.type.startsWith('image/') || f.type === 'application/pdf'
    );
    for (const file of files) {
      const data = await fileToBase64(file);
      setAttachments(prev => [...prev, { type: 'image', data, filename: file.name }]);
    }
  }, []);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) {
      const data = await fileToBase64(file);
      setAttachments(prev => [...prev, { type: 'image', data, filename: file.name }]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const handleFigmaSubmit = useCallback(async () => {
    if (!figmaUrl.trim()) return;
    try {
      const res = await fetch('/api/figma-screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: figmaUrl }),
      });
      const json = await res.json() as { data: string; filename: string };
      setAttachments(prev => [...prev, { type: 'figma', data: json.data, filename: json.filename }]);
      setFigmaUrl('');
      setShowFigmaInput(false);
    } catch {
      // silent — user will see no card appear
    }
  }, [figmaUrl]);

  const handleSend = useCallback(() => {
    if (!input.trim() && attachments.length === 0) return;
    onSendMessage(input.trim(), attachments);
    setInput('');
    setAttachments([]);
  }, [input, attachments, onSendMessage]);

  const canSend = input.trim().length > 0 || attachments.length > 0;

  return (
    <div
      style={{ flex: 1, display: 'flex', flexDirection: 'column' as const, height: '100%', position: 'relative', minWidth: 0 }}
      onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragging(false); }}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      {isDragging && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 50,
          background: 'rgba(228,0,43,0.06)', border: '2px dashed #E4002B',
          borderRadius: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          pointerEvents: 'none',
        }}>
          <div style={{ fontSize: 14, color: '#E4002B', fontWeight: 500 }}>Drop to attach</div>
        </div>
      )}

      {/* Header */}
      <div
        onClick={() => setShowGroupInfo(true)}
        style={{
          padding: '0 24px', height: 56, borderBottom: '1px solid rgba(0,0,0,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          cursor: 'pointer', flexShrink: 0,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 600, color: '#000', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, marginRight: 12 }}>
          {title.includes('|') ? (
            <>
              {title.replace('|', '')}
              <span style={{ color: '#E4002B', fontWeight: 300 }}>|</span>
            </>
          ) : title}
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          {members.map(p => <PersonaAvatar key={p.id} persona={p} />)}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto' as const, padding: '24px 24px 8px' }}>
        {conversation.messages.length === 0 && (
          <div style={{ textAlign: 'center' as const, color: 'rgba(0,0,0,0.25)', fontSize: 13, marginTop: 40 }}>
            Send a message to start the conversation
          </div>
        )}
        {conversation.messages.map((msg, i) => {
          const persona = msg.personaId ? personas.find(p => p.id === msg.personaId) : undefined;
          return <MessageBubble key={i} message={msg} persona={persona} />;
        })}
        {isTyping && <TypingIndicator persona={members[0]} />}
        <div ref={messagesEndRef} />
      </div>

      {/* Attachment chips */}
      {attachments.length > 0 && (
        <div style={{ padding: '8px 24px 0', display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
          {attachments.map((a, i) => (
            <div key={i} style={{
              fontSize: 11, background: 'rgba(0,0,0,0.06)', borderRadius: 6,
              padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(0,0,0,0.6)',
            }}>
              {a.filename}
              <span
                onClick={() => setAttachments(prev => prev.filter((_, j) => j !== i))}
                style={{ cursor: 'pointer', color: 'rgba(0,0,0,0.4)', fontSize: 13, lineHeight: 1 }}
              >
                ×
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Figma URL input */}
      {showFigmaInput && (
        <div style={{ padding: '8px 24px 0', display: 'flex', gap: 8 }}>
          <input
            value={figmaUrl}
            onChange={e => setFigmaUrl(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleFigmaSubmit(); if (e.key === 'Escape') setShowFigmaInput(false); }}
            placeholder="Paste Figma URL…"
            style={{
              flex: 1, padding: '8px 12px', borderRadius: 8,
              border: '1px solid rgba(0,0,0,0.12)', fontSize: 13,
              outline: 'none', fontFamily: 'inherit',
            }}
            autoFocus
          />
          <button
            onClick={handleFigmaSubmit}
            style={{ padding: '8px 14px', borderRadius: 8, background: '#E4002B', color: '#fff', border: 'none', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Attach
          </button>
          <button
            onClick={() => setShowFigmaInput(false)}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.12)', background: 'transparent', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Cancel
          </button>
        </div>
      )}

      {/* Input area */}
      <div style={{ padding: '12px 24px 20px', flexShrink: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'flex-end', gap: 8,
          border: '1.5px solid rgba(0,0,0,0.12)', borderRadius: 12,
          padding: '10px 12px', background: '#fff',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}>
          {/* Paperclip */}
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Attach file"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '2px 4px', color: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', flexShrink: 0 }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
            </svg>
          </button>
          {/* Figma logo */}
          <button
            onClick={() => setShowFigmaInput(v => !v)}
            title="Attach Figma frame"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '2px 4px', color: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', flexShrink: 0 }}
          >
            <svg width="12" height="16" viewBox="0 0 38 57" fill="currentColor">
              <path d="M19 28.5A9.5 9.5 0 1 1 28.5 19 9.5 9.5 0 0 1 19 28.5z"/>
              <path d="M9.5 57A9.5 9.5 0 0 1 9.5 38h9.5v9.5A9.5 9.5 0 0 1 9.5 57z"/>
              <path d="M0 19A9.5 9.5 0 0 1 9.5 9.5H19V28.5H9.5A9.5 9.5 0 0 1 0 19z"/>
              <path d="M0 9.5A9.5 9.5 0 0 1 9.5 0H19V19H9.5A9.5 9.5 0 0 1 0 9.5z"/>
              <path d="M19 0H28.5A9.5 9.5 0 0 1 28.5 19H19z"/>
            </svg>
          </button>

          <textarea
            value={input}
            onChange={e => {
              setInput(e.target.value);
              // Auto-resize
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Message or drag and drop"
            rows={1}
            style={{
              flex: 1, border: 'none', outline: 'none', resize: 'none' as const,
              fontSize: 14, fontFamily: 'inherit', lineHeight: 1.5,
              background: 'transparent', color: '#000',
              maxHeight: 120, overflowY: 'auto' as const,
            }}
          />

          <button
            onClick={handleSend}
            disabled={!canSend}
            style={{
              padding: '6px 14px', borderRadius: 8, border: 'none', flexShrink: 0,
              background: canSend ? '#E4002B' : 'rgba(0,0,0,0.08)',
              color: canSend ? '#fff' : 'rgba(0,0,0,0.3)',
              fontSize: 13, fontWeight: 500,
              cursor: canSend ? 'pointer' : 'default',
              transition: 'background 0.12s',
              fontFamily: 'inherit',
            }}
          >
            Send
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,application/pdf"
        multiple
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />

      {showGroupInfo && (
        <GroupInfoDialog
          conversation={{ ...conversation, title }}
          personas={personas}
          onClose={() => setShowGroupInfo(false)}
          onTitleChange={t => { onTitleChange(t); setShowGroupInfo(false); }}
        />
      )}
    </div>
  );
}
