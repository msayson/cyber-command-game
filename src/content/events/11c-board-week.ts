import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'board-week',
  status: 'draft',
  kind: 'story',
  title: 'The board wants everything by Friday',
  when: { month: [6, 6] },
  cast: { partner: 'partnerLead', junior: 'junior' },
  text: 'The board chair\'s office wants a full account before the review: every incident, every decision, what each sector looks like now and what you would fund next. It is due in 72 hours, and the desk still has to run.\n\nYou can\'t write it alone and take the calls. Someone is going to have a very long week on top of the one they were already having.',
  choices: [
    {
      id: 'partner-writes',
      label: 'Give it to {partner}',
      tradeoff: 'A polished account that reads well outside. {partner} carries the week.',
      result: '{partner} writes it in three nights, chasing figures from people who don\'t return calls. It is clear, honest and well received. {partner.Subject} books nothing for the weekend and doesn\'t say why.',
      cause: 'You handed {partner} the board account on a three-day deadline.',
      requires: { people: [{ who: 'partner', stat: 'trust', above: 20 }] },
      effects: [
        { type: 'strain', who: 'partner', size: 'severe' },
        { type: 'strain', who: 'partner', size: 'medium' },
        { type: 'busy', who: 'partner' },
        { type: 'publicTrust', size: 'small' },
      ],
    },
    {
      id: 'junior-writes',
      label: 'Give it to {junior}',
      tradeoff: 'A real chance for {junior}. It will show in places, and {junior} carries the week.',
      result: '{junior} builds it from the incident logs, which {junior.subject} kept better than anyone. Two charts are redone at midnight. The board asks who wrote it, and you tell them.',
      cause: 'You trusted {junior} with the board account on a three-day deadline.',
      requires: { people: [{ who: 'junior', stat: 'trust', above: 20 }] },
      effects: [
        { type: 'strain', who: 'junior', size: 'severe' },
        { type: 'strain', who: 'junior', size: 'medium' },
        { type: 'busy', who: 'junior' },
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
    {
      id: 'split-it',
      label: 'Put everyone on it',
      tradeoff: 'Fair, and it shows. Everyone still here has a hard week, and the public gets nothing extra.',
      result: 'You take the decisions section and share the rest with whoever is still here. It is finished at 02:00 on Friday over cold food. Nobody enjoys it. Nobody feels it was dumped on them either.',
      cause: 'You shared the board account across the whole team.',
      variants: [
        {
          // Anyone who has left has lost too much trust to match this.
          if: { people: [{ who: 'partner', stat: 'trust', above: 20 }, { who: 'junior', stat: 'trust', above: 20 }] },
          tradeoff: 'Fair, and they see that. Both of them have a hard week, and the public gets nothing extra.',
          result: 'You take the decisions section, and the others divide the rest. It is finished at 02:00 on Friday over cold food. Nobody enjoys it. Nobody feels it was dumped on them either.',
        },
      ],
      effects: [
        { type: 'strain', who: 'partner', size: 'severe' },
        { type: 'strain', who: 'partner', size: 'medium' },
        { type: 'strain', who: 'junior', size: 'severe' },
        { type: 'strain', who: 'junior', size: 'medium' },
        { type: 'trust', who: 'partner', size: 'small' },
        { type: 'trust', who: 'junior', size: 'small' },
      ],
    },
  ],
})
