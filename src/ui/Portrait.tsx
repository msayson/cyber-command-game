import { useState } from 'react'
import { teammates } from '../content'
import type { TeammateId } from '../content/team'
import { moodWords } from '../content/ui'
import type { GameState } from '../sim'
import { mood, portraitPath, type Mood } from './portraits'

function Picture({ src, alt, initial, className }: { src: string; alt: string; initial: string; className: string }) {
  const [missing, setMissing] = useState(false)
  // A picture that fails to load leaves the initial in its place, with the same description.
  if (missing) return <span className={`${className} missing`} role="img" aria-label={alt}>{initial}</span>
  return <img className={className} src={src} alt={alt} width={280} height={360} onError={() => setMissing(true)} />
}

interface Props {
  state: GameState
  id: TeammateId
  size: 'stage' | 'thumb' | 'reaction'
  /** A reaction to show in place of the mood the teammate's state gives. */
  as?: Mood
}

export function Portrait({ state, id, size, as }: Props) {
  const mate = state.teammates[id]
  const shown = as ?? mood(mate)
  const src = `${import.meta.env.BASE_URL}${portraitPath(id, shown)}`
  const alt = `${teammates[id].name}, ${mate.left && !as ? moodWords.left : moodWords[shown]}`
  return (
    <Picture key={src} src={src} alt={alt} initial={teammates[id].name[0]} className={`portrait ${size}${mate.left ? ' left' : ''}`} />
  )
}
