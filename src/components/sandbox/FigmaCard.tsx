// src/components/sandbox/FigmaCard.tsx

interface Props {
  data: string;    // base64 PNG
  filename: string;
}

export function FigmaCard({ data, filename }: Props) {
  return (
    <div style={{
      border: '1px solid rgba(0,0,0,0.1)', borderRadius: 10, overflow: 'hidden',
      marginBottom: 8, background: '#fff', maxWidth: 320,
    }}>
      <img
        src={`data:image/png;base64,${data}`}
        alt={filename}
        style={{ width: '100%', display: 'block' }}
      />
      <div style={{
        padding: '8px 12px', fontSize: 11, color: 'rgba(0,0,0,0.45)',
        borderTop: '1px solid rgba(0,0,0,0.07)', fontFamily: 'monospace',
      }}>
        {filename}
      </div>
    </div>
  );
}
