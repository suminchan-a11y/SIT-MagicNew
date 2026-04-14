// src/components/sandbox/MessageBubble.tsx
import type { Message, Persona } from './types';
import { COLOR_MAP } from './types';
import { FigmaCard } from './FigmaCard';

interface Props {
  message: Message;
  persona?: Persona;
}

export function MessageBubble({ message, persona }: Props) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <div style={{ maxWidth: '66%' }}>
          {message.attachments?.map((a, i) => (
            <FigmaCard key={i} data={a.data} filename={a.filename} />
          ))}
          {message.content && (
            <div style={{
              background: '#1a1a1a', color: '#fff',
              borderRadius: '16px 16px 4px 16px',
              padding: '10px 14px', fontSize: 14, lineHeight: 1.55,
            }}>
              {message.content}
            </div>
          )}
        </div>
      </div>
    );
  }

  const colors = persona ? COLOR_MAP[persona.colorKey] : { bg: 'rgba(0,0,0,0.05)', text: 'rgba(0,0,0,0.6)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column' as const, marginBottom: 20, maxWidth: '72%' }}>
      {persona && (
        <div style={{ fontSize: 11, fontWeight: 600, color: colors.text, marginBottom: 6, letterSpacing: '0.04em' }}>
          {persona.identity.name}
        </div>
      )}
      <div style={{
        background: '#fff', border: '1px solid rgba(0,0,0,0.08)',
        borderRadius: '4px 16px 16px 16px',
        padding: '12px 16px', fontSize: 14, lineHeight: 1.6, color: '#1a1a1a',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        whiteSpace: 'pre-wrap' as const,
      }}>
        {message.content}
      </div>
    </div>
  );
}
