import { useState } from 'react'
import { placeholderEvent } from './content'

export default function App() {
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null)

  return (
    <main>
      <h1>Cyber Command</h1>
      <section aria-labelledby="event-title">
        <h2 id="event-title">{placeholderEvent.title}</h2>
        <p>{placeholderEvent.prompt}</p>
        {placeholderEvent.choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            onClick={() => setSelectedChoice(choice.id)}
          >
            {choice.label}
            <span>{choice.tradeoff}</span>
          </button>
        ))}
        {selectedChoice && (
          <p role="status">
            Selected: {placeholderEvent.choices.find((choice) => choice.id === selectedChoice)?.label}
          </p>
        )}
      </section>
    </main>
  )
}
