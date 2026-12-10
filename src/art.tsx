// Original vector art for the prototype. Swap any of these for collected assets later:
// each one is a plain component, so a replacement only has to keep the same props.
import type { CSSProperties } from 'react'

export type Mood = 'idle' | 'listening' | 'thinking' | 'happy' | 'shy'

export function Cat({ mood = 'idle', size = 160, className = '' }: { mood?: Mood; size?: number; className?: string }) {
  const happy = mood === 'happy'
  return (
    <svg
      className={`cat cat-${mood} ${className}`}
      width={size}
      height={size * 0.9}
      viewBox="0 0 200 180"
      aria-hidden="true"
    >
      <g className="cat-ear cat-ear-l">
        <path d="M34 92 L42 22 L98 58 Z" fill="var(--cat)" stroke="var(--cat)" strokeWidth="12" strokeLinejoin="round" />
        <path d="M50 72 L54 42 L78 60 Z" fill="var(--cat-accent)" />
      </g>
      <g className="cat-ear cat-ear-r">
        <path d="M166 92 L158 22 L102 58 Z" fill="var(--cat)" stroke="var(--cat)" strokeWidth="12" strokeLinejoin="round" />
        <path d="M150 72 L146 42 L122 60 Z" fill="var(--cat-accent)" />
      </g>
      <ellipse cx="100" cy="108" rx="80" ry="62" fill="var(--cat)" />
      {happy ? (
        <g fill="none" stroke="var(--cat-detail)" strokeWidth="5" strokeLinecap="round">
          <path d="M58 108 q12 -14 24 0" />
          <path d="M118 108 q12 -14 24 0" />
        </g>
      ) : (
        <g className="cat-eyes" fill="var(--cat-detail)">
          <ellipse className="cat-eye" cx="70" cy="104" rx="9" ry="12" />
          <ellipse className="cat-eye" cx="130" cy="104" rx="9" ry="12" />
        </g>
      )}
      <path d="M93 122 h14 l-7 8 z" fill="var(--cat-accent)" stroke="var(--cat-accent)" strokeWidth="3" strokeLinejoin="round" />
      <g fill="none" stroke="var(--cat-detail)" strokeWidth="3.5" strokeLinecap="round">
        <path d="M100 132 q-7 10 -16 3" />
        <path d="M100 132 q7 10 16 3" />
        <g className="cat-whiskers" opacity="0.7">
          <path d="M44 122 l-26 -6" />
          <path d="M44 132 l-26 4" />
          <path d="M156 122 l26 -6" />
          <path d="M156 132 l26 4" />
        </g>
      </g>
    </svg>
  )
}

export function Paw({ size = 96, color = 'currentColor', style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill={color} style={style} aria-hidden="true">
      <ellipse cx="20" cy="42" rx="9" ry="12" transform="rotate(-24 20 42)" />
      <ellipse cx="38" cy="25" rx="9.5" ry="13" transform="rotate(-8 38 25)" />
      <ellipse cx="58" cy="25" rx="9.5" ry="13" transform="rotate(8 58 25)" />
      <ellipse cx="76" cy="42" rx="9" ry="12" transform="rotate(24 76 42)" />
      <path d="M48 44c-12 0-24 12-24 25 0 9 7 13 13 13 5 0 7-2 11-2s6 2 11 2c6 0 13-4 13-13 0-13-12-25-24-25z" />
    </svg>
  )
}

export function Bowl({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 120 72" aria-hidden="true">
      <ellipse cx="60" cy="20" rx="46" ry="12" fill="var(--cat-accent)" />
      <circle cx="46" cy="16" r="5" fill="var(--scene-text)" />
      <circle cx="62" cy="13" r="5" fill="var(--scene-text)" />
      <circle cx="76" cy="18" r="5" fill="var(--scene-text)" />
      <path d="M10 22 h100 l-10 40 a10 10 0 0 1 -10 8 h-60 a10 10 0 0 1 -10 -8 z" fill="var(--primary)" />
    </svg>
  )
}

export function Yarn({ size = 64 }: { size?: number }) {
  return (
    <svg width={size * 1.4} height={size} viewBox="0 0 112 80" fill="none" aria-hidden="true">
      <path d="M62 62 q22 14 44 2" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="40" cy="40" r="32" fill="var(--primary)" />
      <g stroke="var(--primary-soft)" strokeWidth="4" strokeLinecap="round">
        <path d="M14 30 q26 -18 52 2" />
        <path d="M10 46 q30 -20 60 4" />
        <path d="M22 64 q-4 -30 22 -54" />
        <path d="M44 70 q-8 -30 14 -54" />
      </g>
    </svg>
  )
}

export function Heart({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 34 C4 22 6 8 14 8 c4 0 6 3 6 5 c0 -2 2 -5 6 -5 c8 0 10 14 -6 26z" fill="var(--error)" />
    </svg>
  )
}

export function Door({ size = 64 }: { size?: number }) {
  return (
    <svg width={size * 0.75} height={size} viewBox="0 0 60 80" aria-hidden="true">
      <rect x="4" y="2" width="52" height="76" rx="8" fill="var(--primary)" />
      <rect x="13" y="11" width="34" height="24" rx="4" fill="var(--primary-soft)" />
      <rect x="17" y="50" width="26" height="22" rx="5" fill="var(--cat-accent)" />
      <circle cx="47" cy="44" r="3.5" fill="var(--cat-accent)" />
    </svg>
  )
}

export function Moon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M40 6a27 27 0 1 0 18 38A22 22 0 0 1 40 6z" fill="var(--cat-accent)" />
      <path d="M50 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="var(--primary)" />
    </svg>
  )
}

export type Category = 'company' | 'food' | 'play' | 'outside' | 'sleep'

/** One piece of art per category, fitted into a square box so rows and tiles line up. */
export function CategoryArt({ cat, size = 44 }: { cat: Category; size?: number }) {
  return (
    <span className="cat-art" style={{ width: size, height: size }}>
      {cat === 'company' && <Heart size={size * 0.9} />}
      {cat === 'food' && <Bowl size={size} />}
      {cat === 'play' && <Yarn size={size * 0.68} />}
      {cat === 'outside' && <Door size={size * 0.95} />}
      {cat === 'sleep' && <Moon size={size * 0.9} />}
    </span>
  )
}

/** iPhone status bar glyphs: signal, Wi-Fi, battery. */
export function StatusGlyphs() {
  return (
    <svg width="78" height="13" viewBox="0 0 78 13" fill="currentColor" aria-hidden="true">
      <rect x="0" y="8.5" width="3.2" height="4.5" rx="0.9" />
      <rect x="4.8" y="6" width="3.2" height="7" rx="0.9" />
      <rect x="9.6" y="3.3" width="3.2" height="9.7" rx="0.9" />
      <rect x="14.4" y="0.5" width="3.2" height="12.5" rx="0.9" />
      <path d="M32 2.6c2.6 0 5 1 6.800 2.700l1.100-1.200A11.500 11.500 0 0 0 32 .9c-3 0-5.800 1.200-7.900 3.200l1.100 1.200A9.800 9.800 0 0 1 32 2.600zm0 3.700c1.600 0 3.100.6 4.200 1.700l1.200-1.200A7.700 7.700 0 0 0 32 4.600c-2 0-3.900.8-5.400 2.200l1.200 1.200A6 6 0 0 1 32 6.300zm0 3.600c.7 0 1.300.3 1.800.7L32 12.700l-1.800-2.100c.5-.4 1.100-.7 1.800-.7z" />
      <rect x="48.500" y="1" width="24" height="11.500" rx="3.600" fill="none" stroke="currentColor" strokeOpacity="0.4" />
      <rect x="50.200" y="2.700" width="20.600" height="8.100" rx="2.100" />
      <path d="M74.200 4.800v4c.8-.3 1.400-1.100 1.400-2s-.6-1.700-1.400-2z" opacity="0.45" />
    </svg>
  )
}

type IconName = 'home' | 'mic' | 'history' | 'paw' | 'back' | 'next' | 'bookmark' | 'bookmarkOn' | 'more' | 'play' | 'pause' | 'check' | 'volume' | 'stop'

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  if (name === 'paw') return <Paw size={size} />
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {name === 'home' && <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" fill="currentColor" />}
      {name === 'mic' && (
        <g {...p}>
          <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
          <path d="M6 11a6 6 0 0 0 12 0M12 17v4" />
        </g>
      )}
      {name === 'history' && (
        <g {...p}>
          <path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5M12 8v4.5l3 2" />
        </g>
      )}
      {name === 'back' && <path {...p} d="M19 12H5m6-6-6 6 6 6" />}
      {name === 'next' && <path {...p} d="M5 12h14m-6-6 6 6-6 6" />}
      {name === 'bookmark' && <path {...p} d="M7 4h10v16l-5-4-5 4z" />}
      {name === 'bookmarkOn' && <path {...p} d="M7 4h10v16l-5-4-5 4z" fill="currentColor" />}
      {name === 'more' && (
        <g fill="currentColor">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </g>
      )}
      {name === 'play' && <path d="M8 5v14l11-7z" fill="currentColor" />}
      {name === 'pause' && <path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" />}
      {name === 'volume' && (
        <g {...p}>
          <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" />
          <path className="vol-1" d="M15.500 9a4.200 4.200 0 0 1 0 6" />
          <path className="vol-2" d="M18 6.500a7.700 7.700 0 0 1 0 11" />
        </g>
      )}
      {name === 'stop' && <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />}
      {name === 'check' && <path {...p} d="m5 12.5 4.5 4.5L19 7.5" />}
    </svg>
  )
}

export function Fish({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 80 48" aria-hidden="true">
      <path d="M58 24 L78 8 v32 z" fill="var(--primary)" />
      <ellipse cx="34" cy="24" rx="30" ry="18" fill="var(--primary)" />
      <path d="M40 9 q8 15 0 30" stroke="var(--primary-soft)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="18" cy="20" r="4" fill="var(--cat-accent)" />
    </svg>
  )
}

export function ToyMouse({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 90 54" fill="none" aria-hidden="true">
      <path d="M66 40 q14 8 20 -8" stroke="var(--error)" strokeWidth="4" strokeLinecap="round" />
      <path d="M6 42 q2 -30 34 -30 q30 0 30 30 z" fill="var(--cat-accent)" />
      <circle cx="42" cy="14" r="10" fill="var(--error)" />
      <circle cx="20" cy="32" r="3.5" fill="var(--scene-text)" />
      <circle cx="6" cy="41" r="3.5" fill="var(--scene-text)" />
    </svg>
  )
}

export function Star({ size = 24, color = 'var(--cat-accent)' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 2 q3 15 18 18 q-15 3 -18 18 q-3 -15 -18 -18 q15 -3 18 -18z" fill={color} />
    </svg>
  )
}
