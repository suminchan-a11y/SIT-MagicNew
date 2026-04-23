import { useState } from 'react';
import type { Persona } from './types';
import { COLOR_MAP } from './types';
import { PersonaProfile } from './PersonaProfile';

interface Props {
  personas: Persona[];
  onStart: (personaId: string) => void;
  onClose: () => void;
}

function PersonaAvatar({ persona, size = 36 }: { persona: Persona; size?: number }) {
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

export function NewChatModal({ personas, onStart, onClose }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  const selectedPersona = personas.find(p => p.id === selected) ?? personas[0];

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClose}
      onKeyDown={e => { if (e.key === 'Enter' && selectedPersona) onStart(selectedPersona.id); if (e.key === 'Escape') onClose(); }}
    >
      <div
        style={{
          background: '#fff', borderRadius: 16, width: 760, maxWidth: '95vw',
          height: 560, maxHeight: '90vh', display: 'flex', flexDirection: 'column' as const,
          overflow: 'hidden', boxShadow: '0 8px 48px rgba(0,0,0,0.18)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>New chat</div>
        </div>

        {/* Body: profile left, list right */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left: profile */}
          <div style={{ width: 380, borderRight: '1px solid rgba(0,0,0,0.07)', overflowY: 'auto' as const }}>
            {selectedPersona && <PersonaProfile persona={selectedPersona} />}
          </div>

          {/* Right: persona list */}
          <div style={{ flex: 1, overflowY: 'auto' as const, padding: '8px 0' }}>
            {personas.map(p => {
              const colors = COLOR_MAP[p.colorKey];
              const isSelected = selected === p.id || (!selected && p === personas[0]);
              return (
                <div
                  key={p.id}
                  onClick={() => setSelected(p.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 20px', cursor: 'pointer',
                    background: isSelected ? 'rgba(218,41,28,0.04)' : 'transparent',
                    borderLeft: isSelected ? '2px solid var(--border-emphasis)' : '2px solid transparent',
                  }}
                >
                  <PersonaAvatar persona={p} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#000' }}>{p.identity.name}</div>
                    <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginTop: 1, whiteSpace: 'nowrap' as const, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.identity.kicker}
                    </div>
                  </div>
                  <div style={{
                    fontSize: 10, fontWeight: 600, letterSpacing: '0.06em',
                    color: colors.text, background: colors.bg,
                    borderRadius: 4, padding: '2px 6px', flexShrink: 0,
                  }}>
                    {p.cohort}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 24px', borderTop: '1px solid rgba(0,0,0,0.07)',
          display: 'flex', justifyContent: 'flex-end', gap: 10,
        }}>
          <button
            onClick={onClose}
            style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.12)', background: 'transparent', fontSize: 14, cursor: 'pointer', color: 'rgba(0,0,0,0.6)', fontFamily: 'inherit' }}
          >
            Cancel
          </button>
          <button
            onClick={() => selectedPersona && onStart(selectedPersona.id)}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: 'var(--bg-brand)', color: '#fff', fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Start chat →
          </button>
        </div>
      </div>
    </div>
  );
}
