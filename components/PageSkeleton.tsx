import './page-skeleton.css';

// Grey blocks in the shape of the page that is loading, shown at once while the server builds the real page.
// Each part is one row of the layout: a coloured banner, a card of lines, a grid of tiles, chips or a list.
export type SkPart = 'hero' | 'card' | 'tiles' | 'grid' | 'chips' | 'list';

export default function PageSkeleton({ title, sub = true, parts }: { title: string; sub?: boolean; parts: SkPart[] }) {
  return (
    <div className="psk" role="status" aria-label={`Loading ${title}`} aria-busy="true">
      <div className="page-head"><div><h1>{title}</h1>{sub && <div className="sk psk-sub" />}</div></div>
      {parts.map((p, i) => <Part key={i} kind={p} />)}
    </div>
  );
}

function Part({ kind }: { kind: SkPart }) {
  if (kind === 'hero') return <div className="sk psk-hero" />;
  if (kind === 'chips') return <div className="psk-row">{[90, 110, 120, 80].map((w) => <span key={w} className="sk psk-chip" style={{ width: w }} />)}</div>;
  if (kind === 'tiles') return <div className="psk-tiles">{[0, 1, 2, 3].map((k) => <div key={k} className="card psk-tile"><span className="sk psk-l" style={{ width: '50%' }} /><span className="sk psk-big" /></div>)}</div>;
  if (kind === 'grid') return <div className="psk-grid">{[0, 1, 2, 3, 4, 5].map((k) => <div key={k} className="card psk-cell"><span className="sk psk-l" style={{ width: '70%' }} /><span className="sk psk-l" style={{ width: '45%' }} /></div>)}</div>;
  if (kind === 'list') return <div className="card psk-card">{[0, 1, 2, 3, 4].map((k) => <div key={k} className="psk-item"><span className="sk psk-dot" /><span className="sk psk-l" style={{ width: `${70 - k * 8}%` }} /></div>)}</div>;
  return <div className="card psk-card"><span className="sk psk-h" /><span className="sk psk-l" style={{ width: '92%' }} /><span className="sk psk-l" style={{ width: '78%' }} /><span className="sk psk-l" style={{ width: '60%' }} /></div>;
}
