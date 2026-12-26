import { ImageResponse } from 'next/og';

const clamp = (v: string | null, max: number) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));

// The card's colours and cheer line follow the score, so a good result looks like one.
function theme(pct: number) {
  if (pct >= 80) return { bg: 'linear-gradient(135deg,#059669 0%,#0d9488 45%,#2563eb 100%)', accent: '#fde047', cheer: 'Excellent!' };
  if (pct >= 60) return { bg: 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#db2777 100%)', accent: '#fde047', cheer: 'Great work!' };
  if (pct >= 40) return { bg: 'linear-gradient(135deg,#2563eb 0%,#7c3aed 55%,#c026d3 100%)', accent: '#fbbf24', cheer: 'Getting there!' };
  return { bg: 'linear-gradient(135deg,#ea580c 0%,#db2777 55%,#7c3aed 100%)', accent: '#fde047', cheer: 'Keep going!' };
}

// A public score card image. It only carries the numbers in the link: no name, no account details.
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const total = Math.max(1, clamp(sp.get('t'), 100));
  const score = Math.min(clamp(sp.get('s'), 100), total);
  const streak = clamp(sp.get('k'), 999);
  const title = sp.get('d') === '1' ? 'Daily challenge' : 'Practice test';
  const pct = Math.round((100 * score) / total);
  const t = theme(pct);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: t.bg, color: '#fff', fontFamily: 'sans-serif', overflow: 'hidden' }}>
        {/* Soft light circles for depth. */}
        <div style={{ position: 'absolute', top: -220, right: -200, width: 620, height: 620, borderRadius: 620, background: 'rgba(255,255,255,0.14)', display: 'flex' }} />
        <div style={{ position: 'absolute', bottom: -260, left: -160, width: 560, height: 560, borderRadius: 560, background: 'rgba(255,255,255,0.10)', display: 'flex' }} />
        <div style={{ position: 'absolute', top: 330, right: 90, width: 120, height: 120, borderRadius: 120, background: 'rgba(255,255,255,0.12)', display: 'flex' }} />

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', padding: 70 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <svg width="84" height="84" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#1E3A8A" /><path d="M41 21.5A14 14 0 1 0 41 42.5" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" /><rect x="38" y="29" width="13" height="6" rx="3" fill="#38BDF8" /></svg>
              <div style={{ display: 'flex', fontSize: 42, fontWeight: 700 }}>COPA ITI Prep</div>
            </div>
            <div style={{ display: 'flex', padding: '12px 28px', borderRadius: 999, background: 'rgba(255,255,255,0.2)', fontSize: 32, fontWeight: 700 }}>{title}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: 64, fontWeight: 800, color: t.accent }}>{t.cheer}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
              <div style={{ display: 'flex', fontSize: 280, fontWeight: 800, lineHeight: 1, textShadow: '0 8px 30px rgba(0,0,0,0.25)' }}>{score}</div>
              <div style={{ display: 'flex', fontSize: 104, fontWeight: 600, opacity: 0.85 }}>{`/ ${total}`}</div>
            </div>
            {/* Score bar */}
            <div style={{ display: 'flex', width: '100%', height: 30, borderRadius: 30, background: 'rgba(255,255,255,0.25)', marginTop: 26 }}>
              <div style={{ display: 'flex', width: `${Math.max(3, pct)}%`, height: 30, borderRadius: 30, background: t.accent }} />
            </div>
            <div style={{ display: 'flex', gap: 18, marginTop: 26 }}>
              <div style={{ display: 'flex', padding: '12px 26px', borderRadius: 18, background: 'rgba(255,255,255,0.95)', color: '#1e1b4b', fontSize: 38, fontWeight: 800 }}>{`${pct}% correct`}</div>
              {streak > 1 && <div style={{ display: 'flex', padding: '12px 26px', borderRadius: 18, background: 'rgba(0,0,0,0.22)', fontSize: 38, fontWeight: 700 }}>{`${streak}-day streak`}</div>}
            </div>
          </div>

          <div style={{ display: 'flex', fontSize: 32, opacity: 0.9 }}>Practise free for the MP ITI Training Officer (COPA) exam</div>
        </div>
      </div>
    ),
    { width: 1080, height: 1080 },
  );
}
