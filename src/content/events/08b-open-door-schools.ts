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
    { if: { facts: ['partner.quit', 'junior.quit', 'lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the school districts\' gateway last month never left. They have reached the student records system: home addresses, medical notes, and the list of children whose whereabouts must not be given to a parent.\n\nShutting it down stops them tonight and closes the schools that can\'t run without it, for a week at least. Leaving it up keeps classrooms open while one district technician works around the intruder, and records will keep leaking until it\'s done.\n\nWith {partner} and {junior} gone, nobody left can clear it live properly. Anything you try will be slow and thin. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So do the districts.' },
    { if: { facts: ['partner.quit', 'junior.quit'] }, text: 'Tuesday, 05:50. Whoever came through the school districts\' gateway last month never left. They have reached the student records system: home addresses, medical notes, and the list of children whose whereabouts must not be given to a parent.\n\nShutting it down stops them tonight and closes the schools that can\'t run without it, for a week at least. Leaving it up keeps classrooms open while one district technician works around the intruder, and records will keep leaking until it\'s done.\n\nWith {partner} and {junior} gone, nobody left can clear it live properly. Anything you try will be slow and thin. {lead} is out checking whether the other sectors have the same guest.\n\nYou knew this door was open. So do the districts.' },
    { if: { facts: ['partner.quit', 'lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the school districts\' gateway last month never left. They have reached the student records system: home addresses, medical notes, and the list of children whose whereabouts must not be given to a parent.\n\nShutting it down stops them tonight and closes the schools that can\'t run without it, for a week at least. Leaving it up keeps classrooms open while one district technician works around the intruder, and records will keep leaking until it\'s done.\n\nWith {partner} gone, {junior} thinks one person can still clear it live, in seven nights. That isn\'t something you can hire in. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So do the districts.' },
    { if: { facts: ['partner.quit'] }, text: 'Tuesday, 05:50. Whoever came through the school districts\' gateway last month never left. They have reached the student records system: home addresses, medical notes, and the list of children whose whereabouts must not be given to a parent.\n\nShutting it down stops them tonight and closes the schools that can\'t run without it, for a week at least. Leaving it up keeps classrooms open while one district technician works around the intruder, and records will keep leaking until it\'s done.\n\nWith {partner} gone, {junior} thinks one person can still clear it live, in seven nights. That isn\'t something you can hire in. {lead} is out checking whether the other sectors have the same guest.\n\nYou knew this door was open. So do the districts.' },
    { if: { facts: ['junior.quit', 'lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the school districts\' gateway last month never left. They have reached the student records system: home addresses, medical notes, and the list of children whose whereabouts must not be given to a parent.\n\nShutting it down stops them tonight and closes the schools that can\'t run without it, for a week at least. Leaving it up keeps classrooms open while one district technician works around the intruder, and records will keep leaking until it\'s done.\n\nWith {junior} gone, {partner} thinks one person can still clear it live, in seven nights. That isn\'t something you can hire in. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So do the districts.' },
    { if: { facts: ['junior.quit'] }, text: 'Tuesday, 05:50. Whoever came through the school districts\' gateway last month never left. They have reached the student records system: home addresses, medical notes, and the list of children whose whereabouts must not be given to a parent.\n\nShutting it down stops them tonight and closes the schools that can\'t run without it, for a week at least. Leaving it up keeps classrooms open while one district technician works around the intruder, and records will keep leaking until it\'s done.\n\nWith {junior} gone, {partner} thinks one person can still clear it live, in seven nights. That isn\'t something you can hire in. {lead} is out checking whether the other sectors have the same guest.\n\nYou knew this door was open. So do the districts.' },
    { if: { facts: ['lead.quit'] }, text: 'Tuesday, 05:50. Whoever came through the school districts\' gateway last month never left. They have reached the student records system: home addresses, medical notes, and the list of children whose whereabouts must not be given to a parent.\n\nShutting it down stops them tonight and closes the schools that can\'t run without it, for a week at least. Leaving it up keeps classrooms open while one district technician works around the intruder, and records will keep leaking until it\'s done.\n\n{partner} and {junior} think they can clear it live, in four nights, beside people who already know them. That isn\'t something you can hire in. Nobody is free to check whether the other sectors have the same guest.\n\nYou knew this door was open. So do the districts.' },
  ],
  choices: [
    {
      id: 'shut-down',
      label: 'Take the school systems offline',
      tradeoff: 'It ends tonight. Families pay for it in closed schools, in public, and {partner} makes the calls.',
      result: 'The leak stops at 07:15, about when the buses would have left. Sixty schools stay shut for a week. Parents miss shifts, and the free lunches have to be handed out in parking lots. {partner} rings principals until the list runs out.',
      cause: 'You took the school systems offline and sixty schools closed.',
      variants: [
        {
          if: { facts: ['partner.quit'] },
          tradeoff: 'It ends tonight. Families pay for it in closed schools, in public, and you make the calls with {partner} gone.',
          result: 'The leak stops at 07:15, about when the buses would have left. Sixty schools stay shut for a week. Parents miss shifts, and the free lunches have to be handed out in parking lots. You ring principals until the list runs out.',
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
      label: 'Keep the schools open',
      tradeoff: 'Classes go on. Children\'s records keep leaking, and the schools come out weaker.',
      result: 'No school closes. It takes the technician nine days to shut the last way in. By then 270 pages are online: the names, phone numbers and home addresses of eleven thousand children. Four of them were on the list of children being kept from an abusive parent. Their families are moved that night. You sign the letters to the rest. They say the office judged this the lesser harm, which is true and doesn\'t help.',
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
