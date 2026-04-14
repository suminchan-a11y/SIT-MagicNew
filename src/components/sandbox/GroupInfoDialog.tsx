import { useState } from 'react';
import type { Conversation, Persona } from './types';
import { COLOR_MAP } from './types';
import { PersonaProfile } from './PersonaProfile';

interface Props {
  conversation: Conversation;
  personas: Persona[];
  onClose: () => void;
  onTitleChange: (title: string) => void;
}

function PersonaAvatar({ persona, size = 32 }: { persona: Persona; size?: number }) {
  const colors = COLOR_MAP[persona.colorKey];
  return (
    <div style={{
      width: size, height: size, borderRadius: Math.round(size * 0.35),
      background: colors.bg, color: colors.text,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: Math.round(size * 0.33), fontWeight: 700, flexShrink: 0,
    }}>
      {persona.initials}
    </div>
  );
}

export function GroupInfoDialog({ conversation, personas, onClose, onTitleChange }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [title, setTitle] = useState(conversation.title);

  const members = personas.filter(p => conversation.personaIds.includes(p.id));

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(2px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#fff', borderRadius: 14, width: 480, maxWidth: '95vw',
          maxHeight: '80vh', display: 'flex', flexDirection: 'column' as const,
          overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.15)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ padding: '24px 24px 20px', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={() => onTitleChange(title)}
            style={{
              fontSize: 18, fontWeight: 600, border: 'none', outline: 'none',
              width: '100%', fontFamily: 'inherit', background: 'transparent',
              padding: 0, color: '#000',
            }}
          />
          {conversation.description && (
            <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.5)', marginTop: 6, lineHeight: 1.5 }}>
              {conversation.description}
            </div>
          )}
        </div>

        <div style={{ overflowY: 'auto' as const, padding: '12px 0' }}>
          <div style={{ padding: '0 24px 8px', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'rgba(0,0,0,0.35)', textTransform: 'uppercase' as const }}>
            Members
          </div>
          {members.map(p => (
            <div key={p.id}>
              <div
                onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 24px', cursor: 'pointer',
                  background: expandedId === p.id ? 'rgba(0,0,0,0.02)' : 'transparent',
                }}
              >
                <PersonaAvatar persona={p} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: '#000' }}>{p.identity.name}</div>
                  <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)' }}>{p.identity.demographics}</div>
                </div>
                <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.3)' }}>{expandedId === p.id ? '▲' : '▼'}</div>
              </div>
              {expandedId === p.id && (
                <div style={{
                  borderTop: '1px solid rgba(0,0,0,0.06)',
                  borderBottom: '1px solid rgba(0,0,0,0.06)',
                  maxHeight: 400, overflowY: 'auto' as const,
                }}>
                  <PersonaProfile persona={p} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
