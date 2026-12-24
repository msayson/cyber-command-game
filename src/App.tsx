import { useState } from 'react'
import { contentVersion, events } from './content'
import { castEvent, createInitialState, renderText } from './sim'

const firstEvent = events[0]
const cast = castEvent(createInitialState(1, contentVersion), firstEvent)

export default function App() {
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null)
  const resolveText = (text: string) => renderText(text, cast)

  return (
    <main>
      <h1>Cyber Command</h1>
      <section aria-labelledby="event-title">
        <h2 id="event-title">{resolveText(firstEvent.title)}</h2>
        <p>{resolveText(firstEvent.text)}</p>
        {firstEvent.choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            onClick={() => setSelectedChoice(choice.id)}
          >
            {resolveText(choice.label)}
            <span>{resolveText(choice.tradeoff)}</span>
          </button>
        ))}
        {selectedChoice && (
          <p role="status">
            Selected: {resolveText(firstEvent.choices.find((choice) => choice.id === selectedChoice)?.label ?? '')}
          </p>
        )}
      </section>
    </main>
  )
}
