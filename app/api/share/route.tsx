import { ImageResponse } from 'next/og';

export const runtime = 'edge';

const clamp = (v: string | null, max: number) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));

// A public score card image. It only carries the numbers in the link: no name, no account details.
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const total = Math.max(1, clamp(sp.get('t'), 100));
  const score = Math.min(clamp(sp.get('s'), 100), total);
  const streak = clamp(sp.get('k'), 999);
  const title = sp.get('d') === '1' ? 'Daily challenge' : 'Practice test';
  const pct = Math.round((100 * score) / total);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 70, background: 'linear-gradient(135deg,#1d3a72,#2f55a4)', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 84, height: 84, borderRadius: 20, background: '#fff', color: '#1d3a72', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800 }}>CI</div>
          <div style={{ display: 'flex', fontSize: 42, fontWeight: 700 }}>COPA ITI Prep</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 38, opacity: 0.85 }}>{title}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
            <div style={{ display: 'flex', fontSize: 260, fontWeight: 800, lineHeight: 1 }}>{score}</div>
            <div style={{ display: 'flex', fontSize: 100, opacity: 0.8 }}>{`/ ${total}`}</div>
          </div>
          <div style={{ display: 'flex', fontSize: 44, marginTop: 10 }}>{`${pct}% correct${streak > 1 ? ` · ${streak}-day streak` : ''}`}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 34, opacity: 0.85 }}>Practise for the MP ITI Training Officer (COPA) exam</div>
      </div>
    ),
    { width: 1080, height: 1080 },
  );
}
