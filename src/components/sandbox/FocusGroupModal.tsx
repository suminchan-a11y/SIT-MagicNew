import { useState } from 'react';
import type { Persona } from './types';
import { COLOR_MAP } from './types';
import { PersonaProfile } from './PersonaProfile';

interface Props {
  personas: Persona[];
  onStart: (personaIds: string[]) => void;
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

function Checkbox({ checked }: { checked: boolean }) {
  return (
    <div style={{
      width: 18, height: 18, borderRadius: 5, flexShrink: 0,
      border: checked ? 'none' : '1.5px solid rgba(0,0,0,0.15)',
      background: checked ? 'var(--bg-brand)' : 'transparent',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'background 0.12s, border-color 0.12s',
    }}>
      {checked && (
        <div style={{
          width: 9, height: 5,
          borderLeft: '1.5px solid #fff',
          borderBottom: '1.5px solid #fff',
          transform: 'rotate(-45deg) translate(1px, -1px)',
        }} />
      )}
    </div>
  );
}

export function FocusGroupModal({ personas, onStart, onClose }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [preview, setPreview] = useState<string>(personas[0]?.id ?? '');

  const toggle = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    setPreview(id);
  };

  const previewPersona = personas.find(p => p.id === preview) ?? personas[0];
  const selectedPersonas = personas.filter(p => selected.has(p.id));
  const canStart = selected.size >= 2;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClose}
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
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>New focus group</div>
          <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.4)' }}>{selected.size} selected</div>
        </div>

        {/* Body */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left: profile */}
          <div style={{ width: 380, borderRight: '1px solid rgba(0,0,0,0.07)', overflowY: 'auto' as const }}>
            {previewPersona && <PersonaProfile persona={previewPersona} />}
          </div>

          {/* Right: multi-select list */}
          <div style={{ flex: 1, overflowY: 'auto' as const, padding: '8px 0' }}>
            {personas.map(p => {
              const colors = COLOR_MAP[p.colorKey];
              const isChecked = selected.has(p.id);
              const isPreviewed = preview === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => toggle(p.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 20px', cursor: 'pointer',
                    background: isPreviewed ? 'rgba(218,41,28,0.04)' : 'transparent',
                  }}
                >
                  <Checkbox checked={isChecked} />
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
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          {/* Stacked avatars */}
          <div style={{ display: 'flex', alignItems: 'center', position: 'relative', height: 28, flex: 1, minWidth: 0 }}>
            {selectedPersonas.map((p, i) => (
              <div key={p.id} style={{ position: 'absolute', left: i * 18 }}>
                <PersonaAvatar persona={p} size={28} />
              </div>
            ))}
            {selected.size > 0 && (
              <div style={{ marginLeft: selected.size * 18 + 8, fontSize: 12, color: 'rgba(0,0,0,0.45)', whiteSpace: 'nowrap' as const }}>
                {selected.size} {selected.size === 1 ? 'persona' : 'personas'} in this focus group
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(0,0,0,0.12)', background: 'transparent', fontSize: 14, cursor: 'pointer', color: 'rgba(0,0,0,0.6)', fontFamily: 'inherit', flexShrink: 0 }}
          >
            Cancel
          </button>
          <button
            disabled={!canStart}
            onClick={() => canStart && onStart([...selected])}
            style={{
              padding: '8px 16px', borderRadius: 8, border: 'none', flexShrink: 0,
              background: canStart ? 'var(--bg-brand)' : 'rgba(0,0,0,0.1)',
              color: canStart ? '#fff' : 'rgba(0,0,0,0.3)',
              fontSize: 14, fontWeight: 500,
              cursor: canStart ? 'pointer' : 'default',
              fontFamily: 'inherit',
            }}
          >
            Start focus group →
          </button>
        </div>
      </div>
    </div>
  );
}
