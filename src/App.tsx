import { useEffect, useState } from 'react'
import { intro, labels } from './content/ui'
import { Sectors, StatusBar, Team } from './ui/Panel'
import { Screen } from './ui/Screen'
import { choose, load, newSession, pick, proceed, scene, store, type Session } from './ui/session'

const saveKey = 'cyber-command-save'

/** A new game. `?seed=` in the address replays a particular one. */
function freshSession(): Session {
  const asked = Number(new URLSearchParams(window.location.search).get('seed') ?? NaN)
  return newSession(Number.isInteger(asked) ? asked : Math.floor(Math.random() * 1_000_000))
}

function start(): { session: Session; problem: string | null } {
  const stored = localStorage.getItem(saveKey)
  if (!stored) return { session: freshSession(), problem: null }
  try {
    return { session: load(stored), problem: null }
  } catch (error) {
    return { session: freshSession(), problem: `${(error as Error).message}. A new game has been started.` }
  }
}

export default function App() {
  const [initial] = useState(start)
  const [session, setSession] = useState(initial.session)
  const [problem, setProblem] = useState(initial.problem)
  const [confirming, setConfirming] = useState(false)
  const current = scene(session)!

  useEffect(() => {
    localStorage.setItem(saveKey, store(session))
  }, [session])

  const move = (next: Session) => {
    setProblem(null)
    setSession(next)
    window.scrollTo(0, 0)
  }
  const restart = () => {
    setConfirming(false)
    move(freshSession())
  }
  const intoPlay = session.view.kind !== 'intro'

  return (
    <div className={intoPlay ? 'game' : 'game alone'}>
      <header>
        <h1>
          <picture>
            <source srcSet={`${import.meta.env.BASE_URL}logo-on-dark.svg`} media="(prefers-color-scheme: dark)" />
            <img className="logo" src={`${import.meta.env.BASE_URL}logo.svg`} alt={intro.title} width="418" height="128" />
          </picture>
        </h1>
        {intoPlay && <StatusBar state={session.state} />}
        {intoPlay && (confirming ? (
          <div className="confirm">
            <button type="button" onClick={restart}>{labels.confirmNewGame}</button>
            <button type="button" onClick={() => setConfirming(false)}>{labels.keepPlaying}</button>
          </div>
        ) : (
          <button type="button" onClick={() => (session.view.kind === 'review' ? restart() : setConfirming(true))}>{labels.newGame}</button>
        ))}
      </header>
      {problem && <p role="alert">{problem}</p>}
      <div className="layout">
        <main data-region="stage">
          <Screen
            key={`${session.state.causes.length}-${session.state.month}-${session.view.kind}-${current.title}`}
            scene={current}
            state={session.state}
            kind={session.view.kind}
            onChoose={(id) => move(choose(session, id))}
            onPick={(id) => move(pick(session, id))}
            onContinue={() => (session.view.kind === 'review' ? restart() : move(proceed(session)))}
          />
        </main>
        {intoPlay && <Team state={session.state} />}
      </div>
      {intoPlay && <Sectors state={session.state} />}
    </div>
  )
}
