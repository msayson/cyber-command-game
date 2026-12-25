import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'open-door-agencies',
  status: 'draft',
  kind: 'story',
  title: 'The door you left open',
  when: { month: [5, 5], facts: ['agencies_left_open'] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: 'Tuesday, 05:50. Whoever came through the agencies\' gateway last month never left. They have reached the shared case system behind housing aid and disability claims, and copies of the files are on their way out.\n\nShutting it down stops them tonight and stops new payments with it, for a week at least. Leaving it up keeps the money moving while the agencies\' own technicians work around the intruder, and files will keep leaking until they finish.\n\n{partner} and {junior} think they can clear it live, in four nights, beside people who already know them. That isn\'t something you can hire in. {lead} is out checking whether the other sectors have the same guest.\n\nYou knew this door was open. So do the agencies.',
  // Every answer hurts somebody, and none of them can be bought off.
  variants: [
    { if: { facts: ['lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the agencies\' gateway last month never left. They have reached the shared case system behind housing aid and disability claims, and copies of the files are on their way out.\n\nShutting it down stops them tonight and stops new payments with it, for a week at least. Leaving it up keeps the money moving while the agencies\' own technicians work around the intruder, and files will keep leaking until they finish.\n\n{partner} and {junior} think they can clear it live, in four nights, beside people who already know them. That isn\'t something you can hire in. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So do the agencies.' },
  ],
  choices: [
    {
      id: 'shut-down',
      label: 'Take the case system offline',
      tradeoff: 'It ends tonight. Claimants pay for it in late money, in public, and {partner} makes the calls.',
      result: 'The leak stops at 07:15. So do the payments. By Thursday there are lines outside the housing offices, and the Courier has a photograph of one that goes around the block. {partner} rings landlords, one after another, asking them to wait.',
      cause: 'You took the case system offline and payments stopped.',
      effects: [
        { type: 'publicTrust', size: '-severe' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
    {
      id: 'keep-running',
      label: 'Keep the payments going',
      tradeoff: 'The money arrives. Claimants\' files keep leaking, and the agencies come out weaker.',
      result: 'Every payment goes out. It takes the agencies\' technicians nine days to shut the last way in, and by then the files of eleven thousand claimants are gone. You sign the letters. They say the office judged this the lesser harm, which is true and doesn\'t help.',
      cause: 'You kept the payments going while claimants\' files leaked.',
      effects: [
        { type: 'publicTrust', size: '-medium', if: { sectors: [{ sector: 'agencies', below: 2 }] } },
        { type: 'security', sector: 'agencies', amount: -1 },
        { type: 'publicTrust', size: '-medium' },
      ],
    },
    {
      id: 'team-nights',
      label: 'Send {partner} and {junior} in for four nights',
      tradeoff: 'Service holds and the leak stops early. {partner} and {junior} pay for it, right before the board review.',
      result: 'They clear it on the fourth night. {junior} falls asleep against a server rack, and {partner} drives home with the window down to stay awake. Almost nothing got out and nobody outside will ever hear how close it was. Neither of them says that you were the one who left the door.',
      cause: '{partner} and {junior} spent four nights closing a door you left open.',
      effects: [
        { type: 'strain', who: 'partner', size: 'medium' },
        { type: 'strain', who: 'junior', size: 'medium' },
        { type: 'trust', who: 'partner', size: '-small' },
        { type: 'trust', who: 'junior', size: '-small' },
        { type: 'busy', who: 'partner' },
        { type: 'busy', who: 'junior' },
      ],
    },
  ],
})
