/**
 * Homi logo — a rounded cocoa plaque with soft, pillow-like cream letters,
 * a gentle volume gradient, a soft brown drop shadow and a sheen that sits
 * ON the letters (never a glow underneath). Pure SVG, no external fonts.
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

const LETTER_FONT = "'Comfortaa','Nunito','Segoe UI',system-ui,sans-serif"

interface WordmarkProps {
  size?: number
  showBow?: boolean
  /**
   * Draw the cocoa plaque behind the letters. Off for the editor header,
   * where the wordmark sits on the app's own shell and must stay transparent.
   */
  showPlaque?: boolean
  className?: string
}

/** Shared letter styling — round caps/joins make the ends soft and pillowy. */
function letterProps(fontSize: number, y: number) {
  return {
    x: 110,
    y,
    textAnchor: 'middle' as const,
    fontFamily: LETTER_FONT,
    fontWeight: 700,
    fontSize,
    letterSpacing: 1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    paintOrder: 'stroke' as const,
  }
}

export function HomiWordmark({ size = 120, showBow = true, showPlaque = true, className }: WordmarkProps) {
  const uid = `hw-${size}-${showBow ? 'bow' : 'plain'}-${showPlaque ? 'plaque' : 'plain'}`
  const gradId = `homi-cream-${uid}`
  const sheenId = `homi-sheen-${uid}`
  const shadowId = `homi-shadow-${uid}`
  const maskId = `homi-letters-${uid}`

  const letters = letterProps(56, 63)

  // Without the plaque the artwork is cropped tight around the letters + bow,
  // so the header logo stays compact instead of carrying empty margins.
  const viewBox = showPlaque ? '0 0 220 92' : '0 8 200 76'
  const aspect = showPlaque ? 0.42 : 76 / 200

  return (
    <svg
      className={className}
      width={size}
      height={size * aspect}
      viewBox={viewBox}
      role="img"
      aria-label="Homi"
    >
      <defs>
        {/* cream volume: lighter on top, warmer at the bottom */}
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBF3" />
          <stop offset="0.5" stopColor="#FFF3E0" />
          <stop offset="1" stopColor="#EDCFB0" />
        </linearGradient>
        {/* sheen that only lands on the letters */}
        <linearGradient id={sheenId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={shadowId} x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="2.6" stdDeviation="2.6" floodColor="#2A1810" floodOpacity="0.5" />
        </filter>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="92">
          <rect width="220" height="92" fill="#000" />
          <text {...letters} fill="#fff" stroke="#fff" strokeWidth={7}>
            Homi
          </text>
        </mask>
      </defs>

      {/* plaque (optional — the editor header uses the transparent wordmark) */}
      {showPlaque && (
        <>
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
          <rect
            x="9"
            y="9"
            width="202"
            height="74"
            rx="18"
            fill="none"
            stroke="#FFF3E0"
            strokeOpacity="0.08"
            strokeWidth="1.5"
          />
        </>
      )}

      {/* soft shadow under the letters */}
      <g filter={`url(#${shadowId})`}>
        <text {...letters} fill={`url(#${gradId})`} stroke="#F7E9D2" strokeWidth="1.2">
          Homi
        </text>
      </g>

      {/* sheen on the upper third of the letters */}
      <g mask={`url(#${maskId})`}>
        <rect x="44" y="14" width="132" height="26" fill={`url(#${sheenId})`} opacity="0.5" />
        <ellipse cx="86" cy="30" rx="16" ry="6" fill="#FFFFFF" opacity="0.35" />
        <ellipse cx="150" cy="28" rx="10" ry="4.5" fill="#FFFFFF" opacity="0.25" />
      </g>

      {showBow && <Bow x={34} y={26} scale={1} />}
    </svg>
  )
}

/** Small burgundy bow (two loops + knot + tails), smooth gradients. */
export function Bow({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 6 C -12 -6, -24 -4, -22 6 C -20 16, -8 16, 0 8 Z" fill={HOMI_COLORS.bow} />
      <path d="M0 6 C 12 -6, 24 -4, 22 6 C 20 16, 8 16, 0 8 Z" fill={HOMI_COLORS.bowLight} />
      <path d="M-3 8 L -9 20 L -3 17 L 1 21 L 3 8 Z" fill={HOMI_COLORS.bow} />
      <circle cx="0" cy="7" r="4.4" fill={HOMI_COLORS.bowLight} />
      <ellipse cx="-9" cy="2" rx="4.5" ry="2.4" fill="#C24A57" opacity="0.7" />
    </g>
  )
}

/** Compact app icon: plaque + letters + bow, squared. */
export function HomiIcon({ size = 64, className }: { size?: number; className?: string }) {
  const uid = `hi-${size}`
  const gradId = `homi-icon-cream-${uid}`
  const sheenId = `homi-icon-sheen-${uid}`
  const shadowId = `homi-icon-shadow-${uid}`
  const maskId = `homi-icon-letters-${uid}`

  // Keep the complete word inside the square at every icon size. The old
  // 40 px text was wider than the 96 px viewBox and got clipped in Windows.
  const letters = {
    ...letterProps(26, 65),
    x: 48,
    textLength: 76,
    lengthAdjust: 'spacingAndGlyphs' as const,
  }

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
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBF3" />
          <stop offset="0.5" stopColor="#FFF3E0" />
          <stop offset="1" stopColor="#EDCFB0" />
        </linearGradient>
        <linearGradient id={sheenId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={shadowId} x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="2.2" stdDeviation="2.2" floodColor="#2A1810" floodOpacity="0.5" />
        </filter>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="96" height="96">
          <rect width="96" height="96" fill="#000" />
          <text {...letters} fill="#fff" stroke="#fff" strokeWidth={6}>
            Homi
          </text>
        </mask>
      </defs>

      <rect
        x="2"
        y="2"
        width="92"
        height="92"
        rx="22"
        fill={HOMI_COLORS.plaque}
        stroke={HOMI_COLORS.plaqueEdge}
        strokeWidth="2"
      />
      <g filter={`url(#${shadowId})`}>
        <text {...letters} fill={`url(#${gradId})`} stroke="#F7E9D2" strokeWidth="1">
          Homi
        </text>
      </g>
      <g mask={`url(#${maskId})`}>
        <rect x="24" y="26" width="52" height="18" fill={`url(#${sheenId})`} opacity="0.5" />
      </g>
      <Bow x={26} y={30} scale={0.7} />
    </svg>
  )
}
