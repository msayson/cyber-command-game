import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'open-door-hospitals',
  status: 'draft',
  kind: 'story',
  title: 'The door you left open',
  when: { month: [5, 5], facts: ['hospitals_left_open'] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: 'Tuesday, 05:50. Whoever came through the hospital group\'s gateway last month never left. They have reached the system that carries lab results and drug orders between wards, and copies of patient files are on their way out.\n\nShutting it down stops them tonight and puts every ward back on paper, with a week of surgery postponed. Leaving it up keeps the wards moving while the hospital\'s own technicians work around the intruder, and files will keep leaking until they finish.\n\n{partner} and {junior} think they can clear it live, in four nights, beside people who already know them. That isn\'t something you can hire in. {lead} is out checking whether the other sectors have the same guest.\n\nYou knew this door was open. So does the hospital group.',
  // Every answer hurts somebody, and none of them can be bought off.
  variants: [
    { if: { facts: ['lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the hospital group\'s gateway last month never left. They have reached the system that carries lab results and drug orders between wards, and copies of patient files are on their way out.\n\nShutting it down stops them tonight and puts every ward back on paper, with a week of surgery postponed. Leaving it up keeps the wards moving while the hospital\'s own technicians work around the intruder, and files will keep leaking until they finish.\n\n{partner} and {junior} think they can clear it live, in four nights, beside people who already know them. That isn\'t something you can hire in. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So does the hospital group.' },
  ],
  choices: [
    {
      id: 'shut-down',
      label: 'Take the ward systems offline',
      tradeoff: 'It ends tonight. Patients pay for it in postponed surgery, in public, and {partner} makes the calls.',
      result: 'The leak stops at 07:15. So do the lab results. Two hundred operations are postponed, ambulances go to the next county, and the Courier finds a man whose surgery has now been moved three times. {partner} rings families until the list runs out.',
      cause: 'You took the hospital systems offline and surgery was postponed.',
      effects: [
        { type: 'publicTrust', size: '-severe' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
    {
      id: 'keep-running',
      label: 'Keep the wards running',
      tradeoff: 'Care goes on. Patient files keep leaking, and the hospitals come out weaker.',
      result: 'No operation is postponed. It takes the hospital\'s technicians nine days to close the last way in, and by then the files of eleven thousand patients are gone. You sign the letters. They say the office judged this the lesser harm, which is true and doesn\'t help.',
      cause: 'You kept the wards running while patient files leaked.',
      effects: [
        { type: 'publicTrust', size: '-medium', if: { sectors: [{ sector: 'hospitals', below: 2 }] } },
        { type: 'security', sector: 'hospitals', amount: -1 },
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
