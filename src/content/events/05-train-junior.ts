import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'train-junior',
  status: 'draft',
  kind: 'story',
  title: 'Train {junior}?',
  when: { month: [3, 3] },
  cast: { lead: 'incidentLead', junior: 'junior' },
  text: 'A regional response course has a place going: four weeks away, hands-on, run by people who have handled the bad ones. {junior} has printed the page and left it, not quite accidentally, on your desk.\n\nRight now {junior} can keep a log and follow a checklist. After the course {junior.subject} could run an incident without somebody standing behind {junior.object}. That matters if something large arrives in the spring.\n\nUntil then, the night rota has one name fewer on it. You know whose name fills the gap.',
  choices: [
    {
      id: 'train',
      label: 'Send {junior} on the course',
      tradeoff: 'A stronger {junior} next month and after. Thinner cover now, mostly on {lead}.',
      result: '{junior} leaves with a borrowed suitcase and a list of questions. For four weeks the second desk is empty. {lead} redraws the rota without comment and writes {lead.possessive} own initials in most of the boxes.',
      cause: 'You sent {junior} to train and covered the gap.',
      recommendedBy: 'junior',
      effects: [
        { type: 'strain', who: 'lead', size: 'small', if: { facts: ['deputy_funded'] } },
        { type: 'strain', who: 'lead', size: 'medium', if: { notFacts: ['deputy_funded'] } },
        { type: 'trust', who: 'junior', size: 'small' },
        { type: 'remember', fact: 'junior.in_training' },
      ],
    },
    {
      id: 'keep-working',
      label: 'Keep {junior} working',
      tradeoff: 'Full cover this month. {junior} learns nothing new, and knows you chose that.',
      result: '{junior} stays on the desk. "No, that makes sense," {junior.subject} says, quickly, and folds the printed page into quarters. The queue gets cleared. The page does not reappear.',
      cause: 'You kept {junior} on the desk instead of training.',
      effects: [
        { type: 'trust', who: 'junior', size: '-small' },
      ],
    },
  ],
})
