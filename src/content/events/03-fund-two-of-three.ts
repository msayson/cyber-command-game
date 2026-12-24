import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'fund-two-of-three',
  status: 'draft',
  kind: 'story',
  title: 'Fund two of three',
  when: { month: [2, 2] },
  cast: { lead: 'incidentLead', partner: 'partnerLead' },
  text: 'The finance officer sends one page. You can afford two programs this year, and there are three on the list.\n\nOffline backups for the hospitals: copies an intruder cannot reach, and rehearsed restores. Phishing defenses for schools: filtering, sign-in protection and short training for staff. Or a funded deputy for {lead}, who has been the only senior responder on call for as long as anyone can remember.\n\n{lead} wants the hospital backups and says so plainly. {lead.Subject} does not mention the deputy. {partner} mentions it for {lead.object}, once, and gets a look for it.\n\nWhatever you leave out will still be there in May.',
  choices: [
    {
      id: 'hospitals-schools',
      label: 'Hospital backups and school phishing defenses',
      tradeoff: 'Two sectors get safer. {lead} stays the only person who can be rung at night.',
      result: 'Both programs start. {lead} says "Good" about the backups and nothing about the deputy. That afternoon {lead.subject} quietly takes the on-call phone off charge and puts it back in {lead.possessive} own pocket.',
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
      tradeoff: 'Hospitals get safer and {lead} gets help. Schools wait another year.',
      result: 'The backups are ordered and the deputy search begins. {lead} reads the job description twice, corrects one acronym and asks, carefully, whether this means somebody else takes weekends.',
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
      tradeoff: 'Schools get safer and {lead} gets help. It is not what {lead} asked for.',
      result: 'Filtering and sign-in protection start rolling out to schools, and the deputy search begins. {lead} says hospitals are where people get hurt. Then {lead.subject} says {lead.subject} will help with the interviews.',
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
