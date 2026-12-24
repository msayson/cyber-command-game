import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'fund-two-of-three',
  status: 'draft',
  kind: 'story',
  title: 'Fund two of three',
  when: { month: [2, 2] },
  cast: { lead: 'incidentLead' },
  text: 'The budget covers two programs. {lead} wants the hospital backups.',
  choices: [
    {
      id: 'hospitals-schools',
      label: 'Hospital backups and school phishing defenses',
      tradeoff: 'Two sectors get safer. {lead} gets no relief.',
      result: 'Both programs start. {lead} says nothing about the deputy.',
      cause: 'You funded hospitals and schools and left {lead} without a deputy.',
      cost: 6,
      recommendedBy: 'lead',
      effects: [
        { type: 'security', sector: 'hospitals', amount: 1 },
        { type: 'security', sector: 'schools', amount: 1 },
        { type: 'trust', who: 'lead', size: '-medium' },
        { type: 'remember', fact: 'hospitals_funded' },
        { type: 'remember', fact: 'schools_funded' },
      ],
    },
    {
      id: 'hospitals-deputy',
      label: 'Hospital backups and a deputy',
      tradeoff: 'Hospitals get safer and {lead} gets help. Schools wait.',
      result: 'The backups are ordered and the deputy search begins.',
      cause: 'You funded hospital backups and a deputy for {lead}.',
      cost: 6,
      recommendedBy: 'lead',
      effects: [
        { type: 'security', sector: 'hospitals', amount: 1 },
        { type: 'trust', who: 'lead', size: 'small' },
        { type: 'remember', fact: 'hospitals_funded' },
        { type: 'remember', fact: 'deputy_funded' },
      ],
    },
    {
      id: 'schools-deputy',
      label: 'School phishing defenses and a deputy',
      tradeoff: 'Schools get safer and {lead} gets help. Hospitals wait.',
      result: 'Training rolls out to schools and the deputy search begins.',
      cause: 'You funded school defenses and a deputy, not hospital backups.',
      cost: 6,
      effects: [
        { type: 'security', sector: 'schools', amount: 1 },
        { type: 'trust', who: 'lead', size: 'small' },
        { type: 'remember', fact: 'schools_funded' },
        { type: 'remember', fact: 'deputy_funded' },
      ],
    },
  ],
})
