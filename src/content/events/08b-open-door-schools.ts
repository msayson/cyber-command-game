import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'open-door-schools',
  status: 'draft',
  kind: 'story',
  title: 'The door you left open',
  when: { month: [5, 5], facts: ['schools_left_open'] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: 'Tuesday, 05:50. Whoever came through the school districts\' gateway last month never left. They have reached the student records system: home addresses, medical notes, and the list of children whose whereabouts must not be given to a parent.\n\nShutting it down stops them tonight and closes the schools that can\'t run without it, for a week at least. Leaving it up keeps classrooms open while one district technician works around the intruder, and records will keep leaking until it\'s done.\n\n{partner} and {junior} think they can clear it live, in four nights, beside people who already know them. That isn\'t something you can hire in. {lead} is out checking whether the other sectors have the same guest.\n\nYou knew this door was open. So do the districts.',
  // Every answer hurts somebody, and none of them can be bought off.
  variants: [
    { if: { facts: ['lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the school districts\' gateway last month never left. They have reached the student records system: home addresses, medical notes, and the list of children whose whereabouts must not be given to a parent.\n\nShutting it down stops them tonight and closes the schools that can\'t run without it, for a week at least. Leaving it up keeps classrooms open while one district technician works around the intruder, and records will keep leaking until it\'s done.\n\n{partner} and {junior} think they can clear it live, in four nights, beside people who already know them. That isn\'t something you can hire in. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So do the districts.' },
  ],
  choices: [
    {
      id: 'shut-down',
      label: 'Take the school systems offline',
      tradeoff: 'It ends tonight. Families pay for it in closed schools, in public, and {partner} makes the calls.',
      result: 'The leak stops at 07:15, about when the buses would have left. Sixty schools stay shut for a week. Parents miss shifts, and the free lunches have to be handed out in parking lots. {partner} rings principals until the list runs out.',
      cause: 'You took the school systems offline and sixty schools closed.',
      effects: [
        { type: 'publicTrust', size: '-severe' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
    {
      id: 'keep-running',
      label: 'Keep the schools open',
      tradeoff: 'Classes go on. Children\'s records keep leaking, and the schools come out weaker.',
      result: 'No school closes. It takes the technician nine days to shut the last way in, and by then the records of eleven thousand children are gone. Four families have to be moved. You sign the letters. They say the office judged this the lesser harm, which is true and doesn\'t help.',
      cause: 'You kept the schools open while children\'s records leaked.',
      effects: [
        { type: 'publicTrust', size: '-medium', if: { sectors: [{ sector: 'schools', below: 2 }] } },
        { type: 'security', sector: 'schools', amount: -1 },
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
