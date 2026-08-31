/**
 * Ícones em SVG inline.
 *
 * Escritos à mão de propósito: manter zero dependência de biblioteca de ícones
 * preserva a única dependência de aplicação do projeto (@supabase/supabase-js).
 */

type Props = {
  className?: string;
};

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
  focusable: false,
};

export function IconePainel({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.6" />
      <rect x="13.5" y="3" width="7.5" height="4.8" rx="1.6" />
      <rect x="13.5" y="10.8" width="7.5" height="10.2" rx="1.6" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6" />
    </svg>
  );
}

export function IconeNuvem({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M7.2 18.5h9.4a3.9 3.9 0 0 0 .5-7.77 5.6 5.6 0 0 0-10.77-1.3A3.94 3.94 0 0 0 7.2 18.5Z" />
    </svg>
  );
}

export function IconeMoeda({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <ellipse cx="12" cy="6.4" rx="7.6" ry="3.1" />
      <path d="M4.4 6.4v11.2c0 1.71 3.4 3.1 7.6 3.1s7.6-1.39 7.6-3.1V6.4" />
      <path d="M4.4 12c0 1.71 3.4 3.1 7.6 3.1s7.6-1.39 7.6-3.1" />
    </svg>
  );
}

export function IconePulso({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M2.8 12h4.1l2.2-5.6 3.9 11.2 2.3-5.6h5.9" />
    </svg>
  );
}

export function IconeAlerta({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M10.7 3.6 2.5 17.8a1.5 1.5 0 0 0 1.3 2.25h16.4a1.5 1.5 0 0 0 1.3-2.25L13.3 3.6a1.5 1.5 0 0 0-2.6 0Z" />
      <path d="M12 9.2v4.1" />
      <path d="M12 16.7h.01" />
    </svg>
  );
}

export function IconeRelogio({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.1V12l3.1 1.9" />
    </svg>
  );
}

export function IconeGota({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.3c3 3.5 5.4 6.44 5.4 9.28A5.4 5.4 0 0 1 6.6 12.58c0-2.84 2.4-5.78 5.4-9.28Z" />
    </svg>
  );
}

export function IconeSeta({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M4.6 12h14.1" />
      <path d="m13.3 6.6 5.4 5.4-5.4 5.4" />
    </svg>
  );
}

export function IconeCheque({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="m4.8 12.6 4.6 4.5 9.8-10.2" />
    </svg>
  );
}

export function IconeChevron({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="m9.4 5.6 6.4 6.4-6.4 6.4" />
    </svg>
  );
}

/** Marca geométrica da Horizonte Log: um horizonte com uma rota partindo dele. */
export function Marca({ className }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden
      focusable="false"
      fill="none"
    >
      <defs>
        <linearGradient id="marca" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="#4F7CFF" />
          <stop offset="100%" stopColor="#7257FF" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" stroke="url(#marca)" strokeWidth="1.4" />
      <path d="M7 20.5h18" stroke="url(#marca)" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M9.5 16.2c3.2 0 4-5.4 7-5.4s3.8 5.4 6 5.4"
        stroke="url(#marca)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="22.5" cy="16.2" r="1.9" fill="#39E69D" />
    </svg>
  );
}

/** Composição decorativa de órbitas do canto superior direito. */
export function Orbitas({ className }: Props) {
  return (
    <svg viewBox="0 0 600 600" className={className} aria-hidden focusable="false" fill="none">
      <g stroke="rgba(150,180,230,0.16)" strokeWidth="0.8">
        <circle cx="300" cy="300" r="120" />
        <circle cx="300" cy="300" r="185" />
        <circle cx="300" cy="300" r="252" />
        <ellipse cx="300" cy="300" rx="252" ry="104" transform="rotate(-24 300 300)" />
        <ellipse cx="300" cy="300" rx="200" ry="200" strokeDasharray="2 12" />
      </g>
      <circle cx="300" cy="115" r="3" fill="rgba(79,124,255,0.5)" />
      <circle cx="482" cy="352" r="2.4" fill="rgba(114,87,255,0.45)" />
      <circle cx="152" cy="238" r="2" fill="rgba(57,230,157,0.35)" />
    </svg>
  );
}
