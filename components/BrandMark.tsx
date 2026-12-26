// The COPA ITI Prep logo: a C with a typing cursor on navy. Same drawing as the app icons (scripts/make-icons.mjs).
export default function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={`brand-mark logo ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 64 64" focusable="false">
        <rect width="64" height="64" rx="15" fill="#1E3A8A" />
        <path d="M41 21.5A14 14 0 1 0 41 42.5" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
        <rect className="brand-cursor" x="38" y="29" width="13" height="6" rx="3" fill="#38BDF8" />
      </svg>
    </span>
  );
}
