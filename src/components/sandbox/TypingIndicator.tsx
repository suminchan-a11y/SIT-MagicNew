// src/components/sandbox/TypingIndicator.tsx
import type { Persona } from './types';
import { COLOR_MAP } from './types';

interface Props {
  persona?: Persona;
}

export function TypingIndicator({ persona }: Props) {
  const colors = persona ? COLOR_MAP[persona.colorKey] : { bg: 'rgba(0,0,0,0.05)', text: 'rgba(0,0,0,0.4)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column' as const, marginBottom: 16, maxWidth: '72%' }}>
      {persona && (
        <div style={{ fontSize: 11, fontWeight: 600, color: colors.text, marginBottom: 6, letterSpacing: '0.04em' }}>
          {persona.identity.name}
        </div>
      )}
      <div style={{
        background: '#fff', border: '1px solid rgba(0,0,0,0.08)',
        borderRadius: '4px 16px 16px 16px',
        padding: '14px 18px', display: 'flex', gap: 5, alignItems: 'center',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      }}>
        {[0, 1, 2].map(i => (
          <div
            key={i}
            style={{
              width: 6, height: 6, borderRadius: '50%',
              background: 'rgba(0,0,0,0.25)',
              animation: `typing-dot 1.2s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
        <style>{`
          @keyframes typing-dot {
            0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
            30% { transform: translateY(-4px); opacity: 1; }
          }
        `}</style>
      </div>
    </div>
  );
}
