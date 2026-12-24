import { teammates } from '../content'
import { labels, roleNames, sectorNames, sectorWords, words } from '../content/ui'
import { balance, isInTraining, sectorIds, teammateIds, type GameState } from '../sim'
import { Portrait } from './Portrait'

type Scale = keyof typeof balance.display

const word = (scale: Scale, value: number) => words[scale][balance.display[scale].filter((from) => value >= from).length]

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
                  <Reading label={labels.strain} value={word('strain', mate.strain)} />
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
        {sectorIds.map((id) => (
          <Reading key={id} label={sectorNames[id]} value={state.sectors[id].revealed ? sectorWords[state.sectors[id].level - 1] : labels.unknown} />
        ))}
      </dl>
    </section>
  )
}
