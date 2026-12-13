// "Twin orbit" loader: three dots circling each other. Pure CSS, follows the text colour,
// and stands still for people who ask their device to reduce motion.
export default function Loader({ size = 40, label = 'Loading', className = '' }: { size?: number; label?: string; className?: string }) {
  return (
    <span className={`loader ${className}`} style={{ width: size, height: size }} role="status" aria-label={label}>
      <i /><i /><i />
    </span>
  );
}

// A centred loader with a line of text, for whole pages and panels.
export function LoaderBlock({ text = 'Loading…', minHeight = 240 }: { text?: string; minHeight?: number }) {
  return (
    <div className="loader-block" style={{ minHeight }}>
      <Loader size={44} label={text} />
      <div className="muted">{text}</div>
    </div>
  );
}
