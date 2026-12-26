import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'press-asks',
  status: 'draft',
  kind: 'story',
  title: 'The press asks who was at fault',
  when: { month: [4, 4] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'By Wednesday the breach is in the Courier. Their reporter, Dana Okafor, has most of it right and is filing at six.\n\n"I have two names already," she says. "Somebody at your office made the calls that weekend, and somebody should have caught that account sooner. Who was it?"\n\nAnything you say will be read inside the building as well as outside it. The press office has offered three lines. None of them is free.',
  choices: [
    {
      id: 'name-lead',
      label: 'Confirm it was {lead}',
      tradeoff: 'The public likes an answer and the story moves on.',
      result: 'You confirm who led the response. The Courier runs it under a photograph taken from an old conference badge. In the office nobody mentions it, very thoroughly. The person named reads it once, closes the tab and asks what time the meeting is.',
      cause: 'You confirmed to a reporter who had led the breach response.',
      effects: [
        { type: 'publicTrust', size: 'small' },
        { type: 'strain', who: 'lead', size: 'large', if: { notFacts: ['junior.led_breach'] } },
        { type: 'trust', who: 'lead', size: '-severe', if: { notFacts: ['junior.led_breach'] } },
        { type: 'trust', who: 'lead', size: '-small', if: { facts: ['junior.led_breach'] } },
        { type: 'strain', who: 'junior', size: 'large', if: { facts: ['junior.led_breach'] } },
        { type: 'trust', who: 'junior', size: '-severe', if: { facts: ['junior.led_breach'] } },
        { type: 'trust', who: 'junior', size: '-medium', if: { notFacts: ['junior.led_breach'], facts: ['lead.quit'] } },
      ],
      variants: [
        {
          if: { facts: ['junior.led_breach'] },
          label: 'Confirm it was {junior}',
          tradeoff: 'The press moves on.',
        },
        {
          if: { facts: ['lead.quit'] },
          label: 'Say it was {lead}, who has left',
          tradeoff: 'The public likes an answer. {lead} is not here to reply.',
          result: 'You give the name of someone who no longer works here. The Courier runs it and moves on. In the office, nobody says anything for most of the afternoon.',
          cause: 'You blamed the breach on a lead who had already gone.',
        },
      ],
    },
    {
      id: 'take-blame',
      label: 'Take the blame yourself',
      tradeoff: 'The public will hold it against the office, and you.',
      result: 'You tell Okafor the decisions were yours and the account review was your responsibility. The headline has your name in it, and the board chair rings at 18:20. The next morning there is coffee on your desk, the good kind. {lead} denies knowing anything about it.',
      cause: 'You took the blame for the breach yourself.',
      variants: [
        {
          if: { facts: ['lead.quit'] },
          result: 'You tell Okafor the decisions were yours and the account review was your responsibility. The headline has your name in it, and the board chair rings at 18:20. The next morning there is coffee on your desk, the good kind.',
        },
      ],
      effects: [
        { type: 'publicTrust', size: '-small' },
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'lead', size: 'medium' },
      ],
    },
    {
      id: 'defer',
      label: 'Defer until the review ends',
      tradeoff: 'Nobody is named. It will look a little like hiding.',
      result: 'You promise findings when the review is complete. Okafor writes that the office "declined to say", which is accurate but reads worse than feels fair. The team can\'t tell if you protected them or only bought time.',
      cause: 'You declined to answer who was at fault.',
      effects: [
        { type: 'publicTrust', size: '-small' },
      ],
    },
  ],
})
