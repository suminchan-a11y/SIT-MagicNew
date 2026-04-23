import type { Conversation, Persona } from './types';
import { COLOR_MAP } from './types';

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  personas: Persona[];
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onNewFocusGroup: () => void;
}

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function AvatarStack({ personaIds, personas }: { personaIds: string[]; personas: Persona[] }) {
  const members = personaIds.map(id => personas.find(p => p.id === id)).filter((p): p is Persona => !!p);
  const stackWidth = members.slice(0, 3).length * 10 + 20;
  return (
    <div style={{ display: 'flex', position: 'relative', width: stackWidth, height: 20, flexShrink: 0 }}>
      {members.slice(0, 3).map((p, i) => {
        const colors = COLOR_MAP[p.colorKey];
        return (
          <div key={p.id} style={{
            position: 'absolute', left: i * 10,
            width: 20, height: 20, borderRadius: 6,
            background: colors.bg, color: colors.text,
            fontSize: 8, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1.5px solid #fafafa',
          }}>
            {p.initials}
          </div>
        );
      })}
    </div>
  );
}

export function Sidebar({ conversations, activeId, personas, onSelect, onNewChat, onNewFocusGroup }: Props) {
  return (
    <div style={{
      width: 220, height: '100%', borderRight: '1px solid rgba(0,0,0,0.08)',
      display: 'flex', flexDirection: 'column' as const, background: '#fafafa', flexShrink: 0,
    }}>
      {/* Section label + buttons */}
      <div style={{ padding: '16px 14px 10px' }}>
        <div style={{
          fontSize: 10, fontWeight: 600, letterSpacing: '0.08em',
          color: 'rgba(0,0,0,0.35)', textTransform: 'uppercase' as const, marginBottom: 10,
        }}>
          Conversations
        </div>
        <button
          onClick={onNewChat}
          style={{
            width: '100%', padding: '8px 12px', marginBottom: 6,
            borderRadius: 8, border: '1.5px solid rgba(218,41,28,0.25)',
            background: 'rgba(218,41,28,0.04)', color: 'var(--text-brand)',
            fontSize: 13, fontWeight: 500, cursor: 'pointer', textAlign: 'left' as const,
            display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit',
          }}
        >
          <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> New chat
        </button>
        <button
          onClick={onNewFocusGroup}
          style={{
            width: '100%', padding: '8px 12px',
            borderRadius: 8, border: '1px solid rgba(0,0,0,0.1)',
            background: 'transparent', color: 'rgba(0,0,0,0.6)',
            fontSize: 13, cursor: 'pointer', textAlign: 'left' as const,
            display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit',
          }}
        >
          <span style={{ fontSize: 14, lineHeight: 1 }}>⊕</span> Focus group
        </button>
      </div>

      {/* Conversation list */}
      <div style={{ flex: 1, overflowY: 'auto' as const }}>
        {conversations.length === 0 && (
          <div style={{ padding: '20px 14px', fontSize: 12, color: 'rgba(0,0,0,0.35)', textAlign: 'center' as const }}>
            No conversations yet
          </div>
        )}
        {conversations.map(conv => {
          const isActive = conv.id === activeId;
          const firstPersona = personas.find(p => p.id === conv.personaIds[0]);
          return (
            <div
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              style={{
                padding: '10px 14px', cursor: 'pointer',
                borderLeft: isActive ? '2px solid var(--border-emphasis)' : '2px solid transparent',
                background: isActive ? 'rgba(218,41,28,0.04)' : 'transparent',
              }}
            >
              <div style={{
                fontSize: 13, fontWeight: isActive ? 500 : 400, color: '#000',
                marginBottom: 3, whiteSpace: 'nowrap' as const,
                overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {conv.title}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const, flex: 1, marginRight: 6 }}>
                  {conv.type === 'focus-group'
                    ? 'Focus group'
                    : firstPersona?.identity.name ?? ''}
                </div>
                <div style={{ fontSize: 10, color: 'rgba(0,0,0,0.3)', flexShrink: 0 }}>
                  {relativeTime(conv.updatedAt)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
