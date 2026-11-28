type IconProps = { className?: string };

const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const icons = {
  web: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M3 8h18M8 21h8M12 18v3" />
    </svg>
  ),
  mobile: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </svg>
  ),
  design: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
    </svg>
  ),
  enterprise: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <rect x="4" y="3" width="16" height="6" rx="1.5" />
      <rect x="4" y="15" width="16" height="6" rx="1.5" />
      <path d="M8 6h.01M8 18h.01M12 9v6" />
    </svg>
  ),
  automation: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M9 7H7a5 5 0 000 10h2M15 7h2a5 5 0 010 10h-2M8 12h8" />
    </svg>
  ),
  store: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M3 4h2l2.2 10.2a2 2 0 002 1.6h7.6a2 2 0 002-1.6L20.5 8H6" />
      <circle cx="9.5" cy="20" r="1.2" />
      <circle cx="17" cy="20" r="1.2" />
    </svg>
  ),
  hotel: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M3 20V9l9-5 9 5v11M3 20h18M9 20v-5h6v5M8 11h.01M16 11h.01" />
    </svg>
  ),
  school: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c2 2 10 2 12 0v-5M22 9v6" />
    </svg>
  ),
  health: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0112 7a4.5 4.5 0 017.5 3c0 5.4-7.5 10-7.5 10z" />
      <path d="M12 10v5M9.5 12.5h5" />
    </svg>
  ),
  startup: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M14 4c3-1 6-1 6-1s0 3-1 6l-6 6-5-5z" />
      <path d="M9 10H5l-2 3 5 1M14 15v4l-3 2-1-5" />
    </svg>
  ),
  phone: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M5 4h3l1.5 4.5-2 1.2a11 11 0 006 6l1.2-2L19 15v3a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2z" />
    </svg>
  ),
  mail: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 6.5L12 13l8.5-6.5" />
    </svg>
  ),
  pin: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  check: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ),
  people: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0113 0M16 4.6a3.5 3.5 0 010 6.8M18 14.5a6.5 6.5 0 013.5 5.5" />
    </svg>
  ),
  document: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
      <path d="M14 3v6h6M8 13h8M8 17h5" />
    </svg>
  ),
  support: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M4 13v-1a8 8 0 0116 0v1" />
      <rect x="3" y="13" width="4" height="6" rx="1.5" />
      <rect x="17" y="13" width="4" height="6" rx="1.5" />
      <path d="M19 19a3 3 0 01-3 2h-3" />
    </svg>
  ),
  speed: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <path d="M13 3L5 13h6l-1 8 8-10h-6z" />
    </svg>
  ),
  key: (p: IconProps) => (
    <svg {...base} className={p.className}>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M17 6l3 3M15 8l2 2" />
    </svg>
  ),
  whatsapp: (p: IconProps) => (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" className={p.className}>
      <path
        fill="currentColor"
        d="M12 2.2A9.8 9.8 0 003.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1012 2.2zm0 17.8a8 8 0 01-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1112 20z"
      />
      <path
        fill="currentColor"
        d="M16.4 14.1c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.6.3 2.7 2.7 0 00-.9 2 4.7 4.7 0 001 2.5 10.7 10.7 0 004.1 3.6c1.5.6 2.1.7 2.9.6a2.4 2.4 0 001.6-1.1 2 2 0 00.1-1.1c0-.1-.2-.2-.4-.3z"
      />
    </svg>
  ),
};

export type IconName = keyof typeof icons;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const C = icons[name];
  return <C className={className} />;
}
