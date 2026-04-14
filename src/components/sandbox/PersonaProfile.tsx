import type { Persona } from './types';
import { COLOR_MAP } from './types';

interface Props {
  persona: Persona;
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase' as const, marginBottom: 8 }}>
        {title}
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column' as const, gap: 6 }}>
        {items.map((item, i) => (
          <li key={i} style={{ fontSize: 13, color: 'rgba(0,0,0,0.7)', lineHeight: 1.5, display: 'flex', gap: 8 }}>
            <span style={{ color: 'rgba(0,0,0,0.25)', flexShrink: 0 }}>—</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PersonaProfile({ persona }: Props) {
  const colors = COLOR_MAP[persona.colorKey];

  return (
    <div style={{ display: 'flex', flexDirection: 'column' as const, height: '100%', overflowY: 'auto' as const }}>
      {/* Avatar + identity */}
      <div style={{ padding: '28px 28px 20px', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
        <div style={{
          width: 52, height: 52, borderRadius: 14,
          background: colors.bg, color: colors.text,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 700, marginBottom: 14,
        }}>
          {persona.initials}
        </div>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase' as const, marginBottom: 4 }}>
          {persona.cohort}
        </div>
        <div style={{ fontSize: 18, fontWeight: 600, color: '#000', marginBottom: 4 }}>
          {persona.identity.name}
        </div>
        <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.55)', lineHeight: 1.5, marginBottom: 10 }}>
          {persona.identity.kicker}
        </div>
        <div style={{
          display: 'inline-block', fontSize: 11, color: 'rgba(0,0,0,0.4)',
          background: 'rgba(0,0,0,0.05)', borderRadius: 4, padding: '2px 8px',
        }}>
          {persona.identity.demographics}
        </div>
      </div>

      {/* Scrollable sections */}
      <div style={{ padding: '20px 28px', flex: 1 }}>
        <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.65)', lineHeight: 1.6, marginBottom: 20, fontStyle: 'italic' }}>
          "{persona.livedExperience}"
        </div>

        <Section title="Influences" items={persona.influences} />
        <Section title="Behaviours" items={persona.behaviours} />
        <Section title="Barriers" items={persona.barriers} />
        <Section title="Motivations" items={persona.motivations} />
        <Section title="Goals" items={persona.goals} />

        {/* The Spiral */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase' as const, marginBottom: 10 }}>
            The Spiral
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 8 }}>
            {persona.spiral.map(s => (
              <div key={s.step} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', background: colors.bg, color: colors.text,
                  fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {s.step}
                </div>
                <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.7)', lineHeight: 1.5, paddingTop: 2 }}>{s.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
