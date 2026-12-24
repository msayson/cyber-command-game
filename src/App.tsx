import { useState } from 'react'
import { storyExample } from './content'

export default function App() {
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null)
  const castNames = { lead: 'Steve' }
  const resolveText = (text: string) => text.replace(/\{lead\}/g, castNames.lead)

  return (
    <main>
      <h1>Cyber Command</h1>
      <section aria-labelledby="event-title">
        <h2 id="event-title">{resolveText(storyExample.title)}</h2>
        <p>{resolveText(storyExample.text)}</p>
        {storyExample.choices.map((choice) => (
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
            Selected: {resolveText(storyExample.choices.find((choice) => choice.id === selectedChoice)?.label ?? '')}
          </p>
        )}
      </section>
    </main>
  )
}
