// art.js — every creature drawn as bold inline SVG shapes: no images, no network.
// Each silhouette is distinct at thumbnail size, tinted per enemy definition.

const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#101820"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.38}" fill="#fff8e7"/>`;

const SHAPES = {
  crab: (t) => `
    <path d="M30 78 Q14 60 26 42 Q10 40 8 24 Q26 22 34 38" fill="${t}"/>
    <path d="M130 78 Q146 60 134 42 Q150 40 152 24 Q134 22 126 38" fill="${t}"/>
    <ellipse cx="80" cy="78" rx="52" ry="36" fill="${t}"/>
    <path d="M34 66 Q80 44 126 66 Q118 96 80 100 Q42 96 34 66" fill="#00000033"/>
    ${eye(62, 58, 6)}${eye(98, 58, 6)}
    <path d="M58 92 Q80 82 102 92" stroke="#101820" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M40 106 l-14 12 M62 112 l-8 14 M98 112 l8 14 M120 106 l14 12" stroke="${t}" stroke-width="7" stroke-linecap="round"/>`,
  eel: (t) => `
    <path d="M18 108 Q50 60 84 92 Q116 122 140 66 Q148 44 128 38 Q104 32 100 58" fill="none" stroke="${t}" stroke-width="26" stroke-linecap="round"/>
    <circle cx="126" cy="44" r="24" fill="${t}"/>
    <path d="M126 20 q4 -16 18 -18 q-2 14 -10 20" fill="#ffd166"/>
    <circle cx="144" cy="4" r="7" fill="#ffe9a8"/>
    ${eye(120, 40, 5)}
    <path d="M132 56 q12 4 16 -4 l-6 12 M118 58 q8 8 18 4" stroke="#101820" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  gull: (t) => `
    <path d="M80 62 Q30 18 6 34 Q34 66 72 76" fill="${t}"/>
    <path d="M84 60 Q124 10 152 26 Q128 62 92 74" fill="${t}" opacity=".85"/>
    <ellipse cx="80" cy="84" rx="30" ry="34" fill="${t}"/>
    <circle cx="80" cy="46" r="20" fill="${t}"/>
    <path d="M94 48 L124 56 L94 64 Z" fill="#f2a541"/>
    ${eye(86, 42, 5)}
    <path d="M66 116 l-6 14 M94 116 l6 14" stroke="#f2a541" stroke-width="5" stroke-linecap="round"/>`,
  jelly: (t) => `
    <path d="M28 74 Q28 22 80 20 Q132 22 132 74 Q112 62 96 74 Q80 62 64 74 Q46 62 28 74Z" fill="${t}" opacity=".92"/>
    <path d="M44 76 q-8 26 4 44 M66 78 q-6 28 4 48 M90 78 q6 28 -4 48 M114 76 q8 26 -4 44" stroke="${t}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
    ${eye(64, 52, 5)}${eye(96, 52, 5)}
    <ellipse cx="80" cy="66" rx="9" ry="6" fill="#101820" opacity=".65"/>`,
  diver: (t) => `
    <path d="M52 128 L58 74 Q80 62 102 74 L108 128 Z" fill="${t}"/>
    <circle cx="80" cy="46" r="30" fill="#c9a24a"/>
    <circle cx="80" cy="46" r="21" fill="#22303c"/>
    <circle cx="72" cy="42" r="4" fill="#9fd8e8"/><circle cx="90" cy="42" r="4" fill="#9fd8e8"/>
    <path d="M50 84 L18 108 M110 84 L142 66" stroke="${t}" stroke-width="13" stroke-linecap="round"/>
    <path d="M142 66 l10 -18 M152 48 l-4 14 M152 48 l-14 2" stroke="#d9d4c5" stroke-width="5" stroke-linecap="round"/>
    <rect x="66" y="88" width="28" height="18" rx="4" fill="#00000040"/>`,
  coffer: (t) => `
    <rect x="24" y="56" width="112" height="62" rx="10" fill="${t}"/>
    <path d="M24 66 Q24 30 80 30 Q136 30 136 66 Z" fill="${t}"/>
    <path d="M24 66 Q80 52 136 66 L136 78 Q80 64 24 78Z" fill="#5b3a1e"/>
    <path d="M42 74 l8 14 l8 -14 M66 76 l8 14 l8 -14 M92 74 l8 14 l8 -14" fill="#fff8e7"/>
    ${eye(56, 48, 5)}${eye(104, 48, 5)}
    <rect x="70" y="84" width="20" height="24" rx="4" fill="#ffd166"/><circle cx="80" cy="94" r="4" fill="#5b3a1e"/>`,
  siren: (t) => `
    <path d="M80 128 Q62 96 70 70 Q50 96 34 104 Q58 118 66 128Z" fill="${t}" opacity=".8"/>
    <path d="M80 128 Q98 96 90 70 Q110 96 126 104 Q102 118 94 128Z" fill="${t}" opacity=".8"/>
    <path d="M62 128 Q66 78 80 66 Q94 78 98 128Z" fill="${t}"/>
    <circle cx="80" cy="46" r="22" fill="#e8dcc8"/>
    <path d="M56 44 Q52 12 80 10 Q108 12 104 44 Q96 28 80 28 Q64 28 56 44" fill="${t}"/>
    ${eye(72, 46, 4)}${eye(88, 46, 4)}
    <ellipse cx="80" cy="60" rx="6" ry="8" fill="#7a2e3f"/>
    <path d="M64 84 Q38 78 28 56 M96 84 Q122 78 132 56" stroke="#e8dcc8" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M18 34 q10 -10 20 0 M122 34 q10 -10 20 0 M24 20 q8 -8 16 0 M120 20 q8 -8 16 0" stroke="#9fd8e8" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  hermit: (t) => `
    <path d="M30 110 Q16 52 66 34 Q122 16 134 66 Q142 104 104 112 Q74 118 66 94 Q60 72 82 68 Q98 66 98 82" fill="none" stroke="${t}" stroke-width="24" stroke-linecap="round"/>
    <circle cx="118" cy="104" r="20" fill="${t}"/>
    <path d="M112 88 q-4 -18 -16 -24 M126 88 q2 -18 14 -24" stroke="${t}" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${eye(94, 60, 5)}${eye(142, 60, 5)}
    <path d="M104 112 q14 8 28 0" stroke="#101820" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  wraith: (t) => `
    <path d="M80 8 Q118 22 116 74 L124 132 L100 116 L84 134 L68 116 L48 132 L46 74 Q44 22 80 8Z" fill="${t}" opacity=".94"/>
    <ellipse cx="64" cy="54" rx="8" ry="13" fill="#16222e"/><ellipse cx="96" cy="54" rx="8" ry="13" fill="#16222e"/>
    <ellipse cx="80" cy="84" rx="10" ry="16" fill="#16222e"/>
    <path d="M48 88 Q20 96 14 118 M112 88 Q140 96 146 118" stroke="${t}" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="146" cy="122" r="10" fill="#ffd166" opacity=".9"/>`,
  leviathan: (t) => `
    <path d="M8 118 Q40 70 84 92 Q128 114 152 58 L132 54 Q118 88 84 72 Q44 54 22 96Z" fill="${t}"/>
    <circle cx="138" cy="50" r="26" fill="${t}"/>
    <path d="M116 34 l-14 -18 M132 28 l-6 -22 M148 30 l4 -22" stroke="${t}" stroke-width="8" stroke-linecap="round"/>
    ${eye(132, 46, 5)}
    <path d="M126 66 q16 10 30 2 l-8 12 M140 70 l4 12" stroke="#fff8e7" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M34 84 q10 -22 30 -24 q-4 20 -16 28" fill="${t}" opacity=".75"/>`,
  maw: (t) => `
    <path d="M80 4 L96 34 L128 18 L126 52 L156 48 L140 78 L158 100 L126 104 L128 136 L96 120 L80 146 L64 120 L32 136 L34 104 L2 100 L20 78 L4 48 L34 52 L32 18 L64 34Z" fill="${t}"/>
    <ellipse cx="80" cy="76" rx="44" ry="40" fill="#2b0f16"/>
    <path d="M44 52 l9 20 l9 -18 M68 46 l8 22 l9 -20 M94 48 l8 18 l9 -16" fill="#fff8e7"/>
    <path d="M50 104 l8 -16 l9 15 M76 110 l8 -18 l9 16 M100 102 l7 -14 l8 12" fill="#fff8e7"/>
    ${eye(58, 30, 5)}${eye(102, 30, 5)}`,
};

/** Inline SVG for one enemy kind, tinted by its definition colour. */
export function enemySvg(art, tint) {
  const shape = SHAPES[art] || SHAPES.crab;
  return `<svg viewBox="0 0 160 150" class="creature" aria-hidden="true">${shape(tint)}</svg>`;
}

/** The keeper: brass helmet, oilskin coat, and the lantern that is your energy. */
export function keeperSvg() {
  return `<svg viewBox="0 0 160 170" class="creature keeper-art" aria-hidden="true">
    <path d="M54 168 L60 96 Q80 84 100 96 L106 168 Z" fill="#31556b"/>
    <path d="M60 96 L44 140 M100 96 L124 122" stroke="#31556b" stroke-width="15" stroke-linecap="round"/>
    <circle cx="80" cy="62" r="27" fill="#e8c39a"/>
    <path d="M50 58 Q52 28 80 26 Q108 28 110 58 L118 66 L42 66Z" fill="#c9a24a"/>
    <circle cx="71" cy="64" r="4" fill="#16222e"/><circle cx="90" cy="64" r="4" fill="#16222e"/>
    <path d="M68 84 Q80 90 94 82" stroke="#5b3a1e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M62 96 h36 l4 22 h-44Z" fill="#22303c"/>
    <g><rect x="112" y="112" width="30" height="38" rx="6" fill="#22303c" stroke="#c9a24a" stroke-width="4"/>
    <circle cx="127" cy="131" r="10" fill="#ffd166"/><circle cx="127" cy="131" r="17" fill="#ffd166" opacity=".25"/></g>
  </svg>`;
}

/** A small lighthouse for the title screen and map header. */
export function lighthouseSvg() {
  return `<svg viewBox="0 0 120 220" class="lighthouse-art" aria-hidden="true">
    <path d="M58 44 L6 12 L10 62Z" fill="#ffd166" opacity=".35"/>
    <path d="M62 44 L114 12 L110 62Z" fill="#ffd166" opacity=".35"/>
    <path d="M42 214 L50 74 h20 L78 214Z" fill="#e8e3d0"/>
    <path d="M47 112 h26 l2 26 H45Z M44 168 h32 l2 26 H42Z" fill="#d64545"/>
    <rect x="46" y="52" width="28" height="24" rx="3" fill="#22303c"/>
    <circle cx="60" cy="64" r="9" fill="#ffd166"/>
    <path d="M42 52 h36 l-8 -16 h-20Z" fill="#22303c"/>
    <path d="M8 214 q14 -12 28 0 q14 -12 28 0 q14 -12 28 0 q10 -9 20 -2" stroke="#4fb3a9" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`;
}
