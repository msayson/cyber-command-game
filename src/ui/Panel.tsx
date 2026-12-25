import { teammates } from '../content'
import { labels, roleNames, sectorNames, sectorWords } from '../content/ui'
import { isInTraining, sectorIds, teammateIds, type GameState } from '../sim'
import { Portrait } from './Portrait'
import { word } from './portraits'
import { SectorIcon } from './SectorIcon'

function Reading({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="reading">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

export function StatusBar({ state }: { state: GameState }) {
  return (
    <dl className="status" data-region="status">
      <div className="reading month">{labels.month.replace('{month}', String(state.month))}</div>
      <Reading label={labels.budget} value={state.budget} />
      <Reading label={labels.publicTrust} value={word('publicTrust', state.publicTrust)} />
      <Reading label={labels.stress} value={word('stress', state.stress)} />
    </dl>
  )
}

export function Team({ state }: { state: GameState }) {
  const teamTrust = teammateIds.reduce((sum, id) => sum + state.teammates[id].trust, 0) / teammateIds.length
  const role = (id: string) => Object.entries(state.roles).find(([, who]) => who === id)?.[0] as keyof typeof roleNames

  return (
    <aside className="team" data-region="team" aria-label={labels.team}>
      <h2>{labels.team}</h2>
      <dl>
        <Reading label={labels.teamTrust} value={word('teamTrust', teamTrust)} />
      </dl>
      {teammateIds.map((id) => {
        const mate = state.teammates[id]
        return (
          <div key={id} className="teammate">
            <Portrait state={state} id={id} size="thumb" />
            <div>
              <h3>{teammates[id].name} <span>{roleNames[role(id)]}</span></h3>
              {mate.left ? <p>{labels.left}</p> : (
                <dl>
                  <Reading label={labels.trust} value={word('trust', mate.trust)} />
                  <Reading label={labels.energy} value={word('strain', mate.strain)} />
                </dl>
              )}
              {isInTraining(state, id) && <p>{labels.away}</p>}
            </div>
          </div>
        )
      })}
    </aside>
  )
}

export function Sectors({ state }: { state: GameState }) {
  return (
    <section className="sectors" data-region="sectors" aria-label={labels.sectors}>
      <h2>{labels.sectors}</h2>
      <dl>
        {sectorIds.map((id) => {
          const level = state.sectors[id].revealed ? state.sectors[id].level : null
          return (
            <div key={id} className="sector">
              <SectorIcon id={id} level={level} />
              <Reading label={sectorNames[id]} value={level === null ? labels.unknown : sectorWords[level - 1]} />
            </div>
          )
        })}
      </dl>
    </section>
  )
}
