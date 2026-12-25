import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'ransom-demand',
  status: 'draft',
  kind: 'story',
  title: 'Should the hospital pay?',
  when: { month: [1, 1] },
  cast: { lead: 'incidentLead', partner: 'partnerLead' },
  text: 'Noon. The group behind the attack has named its price and added a threat: pay, or the patient records it copied go online.\n\nThe FBI advises against paying and says it guarantees nothing. Paying a group under US sanctions can also break the law, and nobody can yet say who this group is. The backups look usable, but restoring from them will take weeks.\n\nThe chief executive closes the office door. "It\'s our hospital and it\'ll be our decision," she says. "But you\'re supposed to have seen these before. What would you do?"',
  choices: [
    {
      id: 'advise-against',
      label: 'Advise them not to pay',
      tradeoff: 'Defensible in public. Weeks on paper, and you will be asked about every one of them.',
      result: 'The hospital restores from backups. It takes most of a month, and {partner} is on the phone to them for all of it. In week two some records appear online. Your advice was sound, and it does not feel that way while you help draft the letters to patients.',
      cause: 'You advised the hospital not to pay the ransom.',
      effects: [
        { type: 'publicTrust', size: 'small' },
        { type: 'stress', size: 'small' },
        { type: 'strain', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'advise-pay',
      label: 'Tell them paying may be the quickest way back',
      tradeoff: 'The hospital is relieved, and so are you. The public will not like where the money went.',
      result: 'The hospital pays after its lawyers check what they can about sanctions. The key that arrives is slow and breaks some files, so the rebuild still takes weeks. The group says it has deleted its copy. Nobody can check. It leaks that your office said yes.',
      cause: 'You advised the hospital that paying the ransom might be quickest.',
      effects: [
        { type: 'publicTrust', size: '-medium' },
        { type: 'stress', size: '-small' },
        { type: 'trust', who: 'lead', size: '-small' },
        { type: 'trust', who: 'partner', size: 'small' },
      ],
    },
    {
      id: 'their-call',
      label: 'Set out the risks and leave it to them',
      tradeoff: 'Honest about whose decision it is.',
      result: 'You go through the sanctions risk, the odds of a working key and what happens to copied data. The chief executive thanks you and takes the decision to her board without you. {partner} hears later that they felt left alone with it.',
      cause: 'You would not tell the hospital whether to pay.',
      effects: [
        { type: 'stress', size: '-small' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
  ],
})
