// One picture per protocol, used by every port tool so a protocol always looks the same.
// A green closed padlock marks the encrypted versions; a red open padlock marks the plain-text ones that are risky.
import type { ReactNode } from 'react';

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const envelope = <><rect x="2.5" y="6" width="14" height="10" rx="1.5" {...P} /><path d="M2.5 7l7 5 7-5" {...P} /></>;
const terminal = <><rect x="2.5" y="4" width="17" height="14" rx="2" {...P} /><path d="M6 9l3 2.5L6 14M11 14h4" {...P} /></>;
const globe = <><circle cx="11" cy="11" r="8" {...P} /><path d="M3 11h16M11 3c-3 3.5-3 12.5 0 16M11 3c3 3.5 3 12.5 0 16" {...P} /></>;
const folder = <path d="M2.5 7V17a1.5 1.5 0 0 0 1.5 1.5h14A1.5 1.5 0 0 0 19.5 17V9a1.5 1.5 0 0 0-1.5-1.5h-7l-2-2.5H4A1.5 1.5 0 0 0 2.5 6.5z" {...P} />;

const BASE: Record<string, ReactNode> = {
  FTP: <>{folder}<path d="M9 15V10.5M7 12.5l2-2 2 2M13.5 10.5V15M11.5 13l2 2 2-2" {...P} /></>,
  SSH: terminal,
  Telnet: terminal,
  SMTP: <>{envelope}<path d="M17 16.5h5M20 14.5l2 2-2 2" {...P} /></>,
  DNS: <><path d="M4 3.5h11a2 2 0 0 1 2 2v13H6a2 2 0 0 1-2-2z" {...P} /><path d="M4 16.5a2 2 0 0 1 2-2h11M8 7.5h5M8 10.5h5" {...P} /></>,
  DHCP: <><path d="M3 8.5l6-5h9a1.5 1.5 0 0 1 1.5 1.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-5z" {...P} /><text x="12.5" y="13" fontSize="6" fontWeight="700" textAnchor="middle" fill="currentColor" stroke="none">IP</text></>,
  TFTP: <><path d="M6 2.5h7l4 4v13H6z" {...P} /><path d="M13 2.5v4h4M12.5 9.5l-2.5 4h3l-2.5 4" {...P} /></>,
  HTTP: globe,
  HTTPS: globe,
  POP3: <>{envelope}<path d="M19.5 3v6M17.5 7l2 2 2-2" {...P} /><path d="M6 19.5h8" {...P} /></>,
  IMAP: <>{envelope}<path d="M17.5 4.5a3 3 0 0 1 4 1.5M21.5 9a3 3 0 0 1-4-1.5M21.5 3.5V6h-2.5M17.5 10V7.5H20" {...P} /></>,
  NTP: <><circle cx="11" cy="11.5" r="8" {...P} /><path d="M11 7v5l3.5 2" {...P} /></>,
  SNMP: <><path d="M3 19h16" {...P} /><path d="M5.5 16v-4M10 16V8M14.5 16v-6M19 16V5" {...P} /></>,
  LDAP: <><rect x="2.5" y="5" width="17" height="13" rx="2" {...P} /><circle cx="8" cy="10.5" r="2" {...P} /><path d="M5 15.5c.6-1.6 1.6-2.3 3-2.3s2.4.7 3 2.3M13 9.5h4M13 12.5h4" {...P} /></>,
  SMB: <>{folder}<circle cx="7" cy="13.5" r="1.4" {...P} /><circle cx="15" cy="11.5" r="1.4" {...P} /><circle cx="15" cy="15.5" r="1.4" {...P} /><path d="M8.3 13l5.4-1.2M8.3 14l5.4 1.2" {...P} /></>,
  IMAPS: <>{envelope}<path d="M17.5 4.5a3 3 0 0 1 4 1.5M21.5 9a3 3 0 0 1-4-1.5M21.5 3.5V6h-2.5M17.5 10V7.5H20" {...P} /></>,
  POP3S: <>{envelope}<path d="M19.5 3v6M17.5 7l2 2 2-2" {...P} /><path d="M6 19.5h8" {...P} /></>,
  MySQL: <><ellipse cx="11" cy="5.5" rx="7" ry="2.5" {...P} /><path d="M4 5.5v11c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-11M4 11c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" {...P} /></>,
  RDP: <><rect x="2.5" y="3.5" width="17" height="12" rx="1.5" {...P} /><path d="M8 19h6M11 15.5V19" {...P} /><rect x="6" y="6.5" width="7" height="5" rx="0.8" {...P} /></>,
};

export const SECURE = new Set(['SSH', 'HTTPS', 'IMAPS', 'POP3S']);
export const PLAIN = new Set(['Telnet', 'HTTP', 'FTP', 'TFTP']);
export const hasIcon = (name: string) => name in BASE;

export default function ProtoIcon({ name, size = 22, className = '' }: { name: string; size?: number; className?: string }) {
  const base = BASE[name];
  if (!base) return null;
  const secure = SECURE.has(name);
  const plain = PLAIN.has(name);
  return (
    <svg className={`proto-icon${className ? ` ${className}` : ''}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {base}
      {secure && (
        <g className="proto-lock secure">
          <rect x="14" y="15" width="9" height="7.5" rx="1.5" fill="#15803d" />
          <path d="M16 15v-1.8a2.5 2.5 0 0 1 5 0V15" fill="none" stroke="#15803d" strokeWidth="1.6" />
        </g>
      )}
      {plain && (
        <g className="proto-lock plain">
          <rect x="14" y="15" width="9" height="7.5" rx="1.5" fill="#dc2626" />
          <path d="M16 15v-1.8a2.5 2.5 0 0 1 5 0" fill="none" stroke="#dc2626" strokeWidth="1.6" transform="translate(2.2 -1.2) rotate(18 18.5 13)" />
        </g>
      )}
    </svg>
  );
}
