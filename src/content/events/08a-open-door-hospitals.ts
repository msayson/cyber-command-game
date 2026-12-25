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
    { if: { facts: ['partner.quit', 'junior.quit', 'lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the hospital group\'s gateway last month never left. They have reached the system that carries lab results and drug orders between wards, and copies of patient files are on their way out.\n\nShutting it down stops them tonight and puts every ward back on paper, with a week of surgery postponed. Leaving it up keeps the wards moving while the hospital\'s own technicians work around the intruder, and files will keep leaking until they finish.\n\nWith {partner} and {junior} gone, nobody left can clear it live properly. Anything you try will be slow and thin. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So does the hospital group.' },
    { if: { facts: ['partner.quit', 'junior.quit'] }, text: 'Tuesday, 05:50. Whoever came through the hospital group\'s gateway last month never left. They have reached the system that carries lab results and drug orders between wards, and copies of patient files are on their way out.\n\nShutting it down stops them tonight and puts every ward back on paper, with a week of surgery postponed. Leaving it up keeps the wards moving while the hospital\'s own technicians work around the intruder, and files will keep leaking until they finish.\n\nWith {partner} and {junior} gone, nobody left can clear it live properly. Anything you try will be slow and thin. {lead} is out checking whether the other sectors have the same guest.\n\nYou knew this door was open. So does the hospital group.' },
    { if: { facts: ['partner.quit', 'lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the hospital group\'s gateway last month never left. They have reached the system that carries lab results and drug orders between wards, and copies of patient files are on their way out.\n\nShutting it down stops them tonight and puts every ward back on paper, with a week of surgery postponed. Leaving it up keeps the wards moving while the hospital\'s own technicians work around the intruder, and files will keep leaking until they finish.\n\nWith {partner} gone, {junior} thinks one person can still clear it live, in seven nights. That isn\'t something you can hire in. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So does the hospital group.' },
    { if: { facts: ['partner.quit'] }, text: 'Tuesday, 05:50. Whoever came through the hospital group\'s gateway last month never left. They have reached the system that carries lab results and drug orders between wards, and copies of patient files are on their way out.\n\nShutting it down stops them tonight and puts every ward back on paper, with a week of surgery postponed. Leaving it up keeps the wards moving while the hospital\'s own technicians work around the intruder, and files will keep leaking until they finish.\n\nWith {partner} gone, {junior} thinks one person can still clear it live, in seven nights. That isn\'t something you can hire in. {lead} is out checking whether the other sectors have the same guest.\n\nYou knew this door was open. So does the hospital group.' },
    { if: { facts: ['junior.quit', 'lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the hospital group\'s gateway last month never left. They have reached the system that carries lab results and drug orders between wards, and copies of patient files are on their way out.\n\nShutting it down stops them tonight and puts every ward back on paper, with a week of surgery postponed. Leaving it up keeps the wards moving while the hospital\'s own technicians work around the intruder, and files will keep leaking until they finish.\n\nWith {junior} gone, {partner} thinks one person can still clear it live, in seven nights. That isn\'t something you can hire in. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So does the hospital group.' },
    { if: { facts: ['junior.quit'] }, text: 'Tuesday, 05:50. Whoever came through the hospital group\'s gateway last month never left. They have reached the system that carries lab results and drug orders between wards, and copies of patient files are on their way out.\n\nShutting it down stops them tonight and puts every ward back on paper, with a week of surgery postponed. Leaving it up keeps the wards moving while the hospital\'s own technicians work around the intruder, and files will keep leaking until they finish.\n\nWith {junior} gone, {partner} thinks one person can still clear it live, in seven nights. That isn\'t something you can hire in. {lead} is out checking whether the other sectors have the same guest.\n\nYou knew this door was open. So does the hospital group.' },
    { if: { facts: ['lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the hospital group\'s gateway last month never left. They have reached the system that carries lab results and drug orders between wards, and copies of patient files are on their way out.\n\nShutting it down stops them tonight and puts every ward back on paper, with a week of surgery postponed. Leaving it up keeps the wards moving while the hospital\'s own technicians work around the intruder, and files will keep leaking until they finish.\n\n{partner} and {junior} think they can clear it live, in four nights, beside people who already know them. That isn\'t something you can hire in. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So does the hospital group.' },
  ],
  choices: [
    {
      id: 'shut-down',
      label: 'Take the ward systems offline',
      tradeoff: 'It ends tonight. Patients pay for it in postponed surgery, in public, and {partner} makes the calls.',
      result: 'The leak stops at 07:15. So do the lab results. Two hundred operations are postponed, ambulances go to the next county, and the Courier finds a man whose surgery has now been moved three times. {partner} rings families until the list runs out.',
      cause: 'You took the hospital systems offline and surgery was postponed.',
      variants: [
        {
          if: { facts: ['partner.quit'] },
          tradeoff: 'It ends tonight. Patients pay for it in postponed surgery, in public, and you make the calls with {partner} gone.',
          result: 'The leak stops at 07:15. So do the lab results. Two hundred operations are postponed, ambulances go to the next county, and the Courier finds a man whose surgery has now been moved three times. You ring families until the list runs out.',
        },
      ],
      effects: [
        { type: 'publicTrust', size: '-severe' },
        { type: 'trust', who: 'partner', size: '-small' },
        { type: 'stress', size: 'small', if: { facts: ['partner.quit'] } },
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
      variants: [
        {
          if: { facts: ['partner.quit', 'junior.quit'] },
          label: 'Patch it with whoever you can find',
          tradeoff: 'Service holds, badly. Your office is too thin to do this well, and people will find out why.',
          result: 'It takes twelve nights of borrowed hands, and they miss things. A reporter at the Courier learns that your office could not do the job because its staff have quit. That is the headline.',
          cause: 'You tried to close the door with an office that people had quit.',
        },
        {
          if: { facts: ['partner.quit'] },
          label: 'Send {junior} in alone for seven nights',
          tradeoff: 'Service holds and the leak stops, but later. {junior} pays heavily for it, right before the board review.',
          result: '{junior} clears it on the seventh night, working alone. More got out than should have, and {junior} can barely keep {junior.possessive} eyes open. Nothing is said about who left the door.',
          cause: '{junior} spent seven nights alone closing a door you left open.',
        },
        {
          if: { facts: ['junior.quit'] },
          label: 'Send {partner} in alone for seven nights',
          tradeoff: 'Service holds and the leak stops, but later. {partner} pays heavily for it, right before the board review.',
          result: '{partner} clears it on the seventh night, working alone. More got out than should have, and {partner} can barely keep {partner.possessive} eyes open. Nothing is said about who left the door.',
          cause: '{partner} spent seven nights alone closing a door you left open.',
        },
      ],
      effects: [
        { type: 'strain', who: 'partner', size: 'medium' },
        { type: 'strain', who: 'junior', size: 'medium' },
        // One person alone carries it for longer.
        { type: 'strain', who: 'junior', size: 'medium', if: { facts: ['partner.quit'] } },
        { type: 'strain', who: 'partner', size: 'medium', if: { facts: ['junior.quit'] } },
        // Nobody left to send: the job is done badly, and the reason gets out.
        { type: 'publicTrust', size: '-large', if: { facts: ['partner.quit', 'junior.quit'] } },
        { type: 'stress', size: 'large', if: { facts: ['partner.quit', 'junior.quit'] } },
        { type: 'busy', who: 'player', if: { facts: ['partner.quit', 'junior.quit'] } },
        { type: 'trust', who: 'partner', size: '-small' },
        { type: 'trust', who: 'junior', size: '-small' },
        { type: 'busy', who: 'partner' },
        { type: 'busy', who: 'junior' },
      ],
    },
  ],
})
