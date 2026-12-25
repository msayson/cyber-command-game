import type { SectorId } from '../sim'

// What each sector is, drawn in the middle of its layers.
const glyphs: Record<SectorId, string> = {
  hospitals: 'M21.5 16h5v5.5H32v5h-5.5V32h-5v-5.5H16v-5h5.5z',
  schools: 'M24 17l10 5-10 5-10-5zM18.5 26.5v3.5c3 2.5 8 2.5 11 0v-3.5L24 29.5z',
  agencies: 'M24 15l9 5v2H15v-2zM17 23h3v6h-3zm5.5 0h3v6h-3zm5.5 0h3v6h-3zM15 30h18v3H15z',
}

const radii = [17.5, 22]

/** A sector with a ring for each security level above the lowest, or a dashed ring while nobody has looked. */
export function SectorIcon({ id, level }: { id: SectorId; level: number | null }) {
  return (
    // The level is written beside the icon, so the drawing says nothing extra to a screen reader.
    <svg className="sector-icon" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" data-level={level ?? 'unknown'}>
      <path d={glyphs[id]} fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="2">
        {level === null
          ? <circle cx="24" cy="24" r={radii[0]} strokeDasharray="4 5" />
          : radii.slice(0, level - 1).map((r) => <circle key={r} className="layer" cx="24" cy="24" r={r} />)}
      </g>
      {level === null && <text x="41" y="14" textAnchor="middle" fontSize="18" fontWeight="700" fill="currentColor">?</text>}
    </svg>
  )
}
