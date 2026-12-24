import { teammates } from '../content'
import { labels, roleNames, sectorNames, sectorWords, words } from '../content/ui'
import { balance, isInTraining, sectorIds, teammateIds, type GameState } from '../sim'

type Scale = keyof typeof balance.display

const word = (scale: Scale, value: number) => words[scale][balance.display[scale].filter((from) => value >= from).length]

function Reading({ label, scale, value }: { label: string; scale: Scale; value: number }) {
  return (
    <div className="reading">
      <dt>{label}</dt>
      <dd>{word(scale, value)}</dd>
    </div>
  )
}

export function Panel({ state }: { state: GameState }) {
  const teamTrust = teammateIds.reduce((sum, id) => sum + state.teammates[id].trust, 0) / teammateIds.length
  const role = (id: string) => Object.entries(state.roles).find(([, who]) => who === id)?.[0] as keyof typeof roleNames

  return (
    <aside aria-label={labels.office}>
      <section>
        <h2>{labels.month.replace('{month}', String(state.month))}</h2>
        <dl>
          <div className="reading">
            <dt>{labels.budget}</dt>
            <dd>{state.budget}</dd>
          </div>
          <Reading label={labels.publicTrust} scale="publicTrust" value={state.publicTrust} />
          <Reading label={labels.stress} scale="stress" value={state.stress} />
        </dl>
      </section>
      <section>
        <h2>{labels.team}</h2>
        <dl>
          <Reading label={labels.teamTrust} scale="teamTrust" value={teamTrust} />
        </dl>
        {teammateIds.map((id) => {
          const mate = state.teammates[id]
          return (
            <div key={id} className="teammate">
              <h3>{teammates[id].name} <span>{roleNames[role(id)]}</span></h3>
              {mate.left ? <p>{labels.left}</p> : (
                <dl>
                  <Reading label={labels.trust} scale="trust" value={mate.trust} />
                  <Reading label={labels.strain} scale="strain" value={mate.strain} />
                </dl>
              )}
              {isInTraining(state, id) && <p>{labels.away}</p>}
            </div>
          )
        })}
      </section>
      <section>
        <h2>{labels.sectors}</h2>
        <dl>
          {sectorIds.map((id) => (
            <div key={id} className="reading">
              <dt>{sectorNames[id]}</dt>
              <dd>{state.sectors[id].revealed ? sectorWords[state.sectors[id].level - 1] : labels.unknown}</dd>
            </div>
          ))}
        </dl>
      </section>
    </aside>
  )
}
