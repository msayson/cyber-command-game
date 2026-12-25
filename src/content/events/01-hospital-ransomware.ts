import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'hospital-ransomware',
  status: 'draft',
  kind: 'story',
  title: 'Ransomware on day one',
  when: { month: [1, 1] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: 'Your first morning, 7:40. St. Brannoch Regional Hospital has lost its patient records system to ransomware. Screens on every ward show the same demand and a clock that started at 96 hours. The note says patient records were copied too. If so, the hospital has 60 days at most to tell patients and federal health regulators.\n\nThe hospital has called the FBI and switched to paper. Ambulances are being sent to the next town. Their chief executive is on line two and would like to know who is in charge.\n\n{lead} is already standing, headset on, waiting for you to say something. {partner} is looking for the hospital\'s press officer. {junior} has opened a new notebook and written the date.',
  choices: [
    {
      id: 'lead-leads',
      label: 'Let {lead} lead',
      tradeoff: '{lead} has done this many times. {lead.Subject} will also be doing it alone, and will not ask for help.',
      result: '{lead} takes the incident and does not look back. Within the hour there is a timeline on the wall, a containment plan for the clinical network and a short list of things the hospital must stop doing. You are briefed twice a day. Nobody asks whether {lead} has eaten.',
      cause: 'You let {lead} carry the day-one ransomware.',
      effects: [
        { type: 'strain', who: 'lead', size: 'medium' },
        { type: 'trust', who: 'lead', size: 'medium' },
      ],
    },
    {
      id: 'take-over',
      label: 'Take over',
      tradeoff: 'The hospital hears from the top. You will carry it, and {lead} will be left watching.',
      result: 'You run the response yourself. You make reasonable calls, slowly, and check two of them with {lead} in the corridor. The hospital is glad to have the director on the line. {lead} says "Your call" in a voice with nothing in it. By evening your neck hurts.',
      cause: 'You took the day-one ransomware away from {lead}.',
      effects: [
        { type: 'stress', size: 'large' },
        { type: 'trust', who: 'lead', size: '-small' },
      ],
    },
    {
      id: 'coordinate-team',
      label: 'Coordinate as a team',
      tradeoff: 'Slower to start, and everyone gets a late night. The hospital sees a whole office behind it.',
      result: 'Everyone takes a piece. {lead} works containment, {partner} keeps the hospital and the press office calm, {junior} keeps the log, and you make the decisions that need a signature. The first hour is untidy. By the third it looks like a team that has met before.',
      cause: 'You ran the day-one ransomware as a team.',
      requires: { value: { name: 'stress', below: 75 } },
      effects: [
        { type: 'strain', who: 'lead', size: 'small' },
        { type: 'trust', who: 'lead', size: 'small' },
        { type: 'strain', who: 'partner', size: 'small' },
        { type: 'strain', who: 'junior', size: 'small' },
        { type: 'stress', size: 'small' },
        { type: 'publicTrust', size: 'small' },
      ],
    },
  ],
})
