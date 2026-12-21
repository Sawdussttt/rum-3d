/**
 * Homi logo — a rounded cocoa plaque with creamy gingham letters and a small
 * burgundy bow on the "H". Pure SVG so it scales from 16 px to a splash.
 */

export const HOMI_COLORS = {
  plaque: '#3E2B22',
  plaqueEdge: '#4A3328',
  cream: '#FFF3E0',
  creamDeep: '#F5E6CC',
  gingham: '#C9A987',
  ginghamDark: '#9C7754',
  bow: '#7E1F2B',
  bowLight: '#9B2634',
} as const

export function HomiWordmark({
  size = 120,
  showBow = true,
  className,
}: {
  size?: number
  showBow?: boolean
  className?: string
}) {
  const id = `homi-gingham-${size}-${showBow ? 'bow' : 'plain'}`
  return (
    <svg
      className={className}
      width={size}
      height={size * 0.42}
      viewBox="0 0 220 92"
      role="img"
      aria-label="Homi"
    >
      <defs>
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill={HOMI_COLORS.cream} />
          <rect width="14" height="6" fill={HOMI_COLORS.gingham} opacity="0.55" />
          <rect width="6" height="14" fill={HOMI_COLORS.ginghamDark} opacity="0.35" />
          <rect width="6" height="6" fill={HOMI_COLORS.gingham} opacity="0.5" />
        </pattern>
      </defs>

      {/* plaque */}
      <rect
        x="2"
        y="2"
        width="216"
        height="88"
        rx="24"
        fill={HOMI_COLORS.plaque}
        stroke={HOMI_COLORS.plaqueEdge}
        strokeWidth="2"
      />
      <rect x="9" y="9" width="202" height="74" rx="18" fill="none" stroke="#FFF3E0" strokeOpacity="0.08" strokeWidth="1.5" />

      <text
        x="110"
        y="66"
        textAnchor="middle"
        fontFamily="'Comfortaa','Nunito','Segoe UI',system-ui,sans-serif"
        fontWeight="700"
        fontSize="58"
        letterSpacing="1"
        fill={`url(#${id})`}
        stroke={HOMI_COLORS.creamDeep}
        strokeWidth="0.6"
      >
        Homi
      </text>

      {showBow && <Bow x={34} y={26} scale={1} />}
    </svg>
  )
}

/** Small burgundy bow (two loops + knot + tails). */
export function Bow({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M0 6 C -12 -6, -24 -4, -22 6 C -20 16, -8 16, 0 8 Z"
        fill={HOMI_COLORS.bow}
      />
      <path
        d="M0 6 C 12 -6, 24 -4, 22 6 C 20 16, 8 16, 0 8 Z"
        fill={HOMI_COLORS.bowLight}
      />
      <path d="M-3 8 L -9 20 L -3 17 L 1 21 L 3 8 Z" fill={HOMI_COLORS.bow} />
      <circle cx="0" cy="7" r="4.4" fill={HOMI_COLORS.bowLight} />
    </g>
  )
}

/** Compact app icon: plaque + letters + bow, squared. */
export function HomiIcon({ size = 64, className }: { size?: number; className?: string }) {
  const id = `homi-icon-${size}`
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role="img"
      aria-label="Homi"
    >
      <defs>
        <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={HOMI_COLORS.cream} />
          <rect width="12" height="5" fill={HOMI_COLORS.gingham} opacity="0.55" />
          <rect width="5" height="12" fill={HOMI_COLORS.ginghamDark} opacity="0.35" />
        </pattern>
      </defs>
      <rect x="2" y="2" width="92" height="92" rx="22" fill={HOMI_COLORS.plaque} stroke={HOMI_COLORS.plaqueEdge} strokeWidth="2" />
      <text
        x="50"
        y="62"
        textAnchor="middle"
        fontFamily="'Comfortaa','Nunito','Segoe UI',system-ui,sans-serif"
        fontWeight="700"
        fontSize="40"
        fill={`url(#${id})`}
        stroke={HOMI_COLORS.creamDeep}
        strokeWidth="0.5"
      >
        Homi
      </text>
      <Bow x={26} y={30} scale={0.7} />
    </svg>
  )
}
