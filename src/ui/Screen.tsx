import { useEffect, useRef } from 'react'
import { teammates } from '../content'
import { changeWords, memo, reviewText } from '../content/ui'
import type { GameState } from '../sim'
import { Portrait } from './Portrait'
import type { Scene } from './session'

interface Props {
  scene: Scene
  state: GameState
  kind: string
  onChoose: (choiceId: string) => void
  onPick: (conversationId: string) => void
  onContinue: () => void
}

const headings = new Set([reviewText.causes, reviewText.publicCauses, reviewText.sectors, memo.heading])

const arrowWords = (label: string, change: number) =>
  (change > 0 ? changeWords.up : change < -1 ? changeWords.fell : changeWords.down).replace('{label}', label)

/** The one generic screen: every event, briefing and report is drawn here. */
export function Screen({ scene, state, kind, onChoose, onPick, onContinue }: Props) {
  // Focus lands on the title of each new screen, so the next Tab reaches the first button.
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus(), [])

  // Reactions sit under the text, each with its words. Otherwise the cast stands beside it.
  const shown = scene.reactions ? [] : scene.cast
  // The opening has no side panels, so its cast stands in a row under the title instead.
  const inRow = kind === 'intro'
  const cast = shown.length > 0 && (
    <div className={inRow ? 'cast row' : 'cast'}>
      {shown.map((id) => <Portrait key={id} state={state} id={id} size="stage" />)}
    </div>
  )

  return (
    <section
      className={cast && !inRow ? 'scene with-cast' : 'scene'}
      data-screen={kind}
      data-event={scene.type === 'event' ? scene.id : undefined}
      aria-labelledby="scene-title"
    >
      {!inRow && cast}
      <div>
        <h2 id="scene-title" tabIndex={-1} ref={title}>{scene.title}</h2>
        {inRow && cast}
        {scene.paragraphs.map((text, index) => (
          headings.has(text) ? <h3 key={index}>{text}</h3> : <p key={index}>{text}</p>
        ))}
        {scene.reactions && scene.reactions.length > 0 && (
          <ul className="reactions">
            {scene.reactions.map((item) => (
              <li key={item.id} data-reaction={item.id}>
                <Portrait state={state} id={item.id} size="reaction" as={item.mood} />
                <strong>{teammates[item.id].name}</strong>
                {item.readings && (
                  // Month end lists each level on its own row; after a choice the arrows share a line.
                  <dl className={item.readings.some((reading) => reading.value) ? undefined : 'arrows'}>
                    {item.readings.map(({ label, value, change }) => (
                      <div key={label} className="reading">
                        <dt>{label}</dt>
                        <dd>
                          {value}
                          {/* The arrow keeps its own width, so the words line up with or without one. */}
                          <span className="change">
                            {change !== 0 && (
                              <span className={change > 0 ? 'up' : 'down'} role="img" aria-label={arrowWords(label, change)}>
                                {change > 0 ? '▲' : '▼'.repeat(-change)}
                              </span>
                            )}
                          </span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                {(!item.readings || item.text) && <span>{item.text}</span>}
              </li>
            ))}
          </ul>
        )}
        {scene.type === 'event' && (
          <div className="choices">
            {scene.choices.map((choice) => (
              <button key={choice.id} type="button" data-choice={choice.id} disabled={choice.disabled} onClick={() => onChoose(choice.id)}>
                <strong>{choice.label}</strong>
                <span>{choice.tradeoff}</span>
                {choice.price && <span className="price">{choice.price}</span>}
              </button>
            ))}
          </div>
        )}
        {scene.type === 'conversations' && (
          <div className="choices">
            {scene.options.map((option) => (
              <button key={option.id} type="button" data-conversation={option.id} onClick={() => onPick(option.id)}>
                <strong>{option.with}</strong>
                <span>{option.title}</span>
              </button>
            ))}
          </div>
        )}
        {scene.type === 'page' && scene.button && (
          <button type="button" className="continue" data-continue onClick={onContinue}>{scene.button}</button>
        )}
      </div>
    </section>
  )
}
