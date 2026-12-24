import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'meet-the-team',
  status: 'draft',
  kind: 'story',
  title: 'Meet the team',
  when: { month: [1, 1] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: 'The intrusion is contained. The hospital will be on paper for weeks yet, but the first night is over, and {partner} books the small meeting room and brings biscuits. It is the first time all four of you have sat down together.\n\nThere is no agenda. {lead} has arms folded. {partner} is waiting to see what sort of person you are. {junior} has prepared something and is trying not to look as though they have.\n\nYou have time for one good question before the next call. What you ask will tell them what you care about, and the answer is the first honest look you get at one of the three sectors.',
  choices: [
    {
      id: 'ask-incidents',
      label: 'Ask {lead} where the last incidents hit',
      tradeoff: 'Start with what has already gone wrong. It shows you how the hospitals stand.',
      result: '{lead} walks you through the hospital record without notes: which trusts patch on time, which ones keep one backup on the same network as the original, and which one has been promising to fix that for two years. When {lead.subject} finishes, {lead.subject} looks faintly surprised that anyone asked.',
      cause: 'You asked {lead} about past incidents first.',
      effects: [
        { type: 'reveal', sector: 'hospitals' },
        { type: 'remember', fact: 'briefing_complete' },
      ],
    },
    {
      id: 'ask-partners',
      label: 'Ask {partner} what partners complain about',
      tradeoff: 'Start with the people outside this room. It shows you how the schools stand.',
      result: '{partner} tells you what head teachers say when nobody from government is in the room. They get guidance documents and no help. Staff share passwords because lessons start in five minutes. Two districts have stopped reporting phishing at all, because nothing ever came back.',
      cause: 'You asked {partner} about the partners first.',
      effects: [
        { type: 'reveal', sector: 'schools' },
        { type: 'trust', who: 'partner', size: 'small' },
        { type: 'remember', fact: 'briefing_complete' },
      ],
    },
    {
      id: 'ask-gaps',
      label: 'Ask {junior} what nobody has checked',
      tradeoff: 'Start with what nobody owns. It shows you how the government agencies stand.',
      result: '{junior} slides an audit across the table, two years old, with a coffee ring on it. It covers access to the big agency systems: old accounts still active, shared administrator logins, findings marked "in progress". {junior.Subject} found it in a shared drive and has been worried ever since.',
      cause: 'You asked {junior} what had been missed.',
      effects: [
        { type: 'reveal', sector: 'agencies' },
        { type: 'trust', who: 'junior', size: 'small' },
        { type: 'remember', fact: 'briefing_complete' },
      ],
    },
  ],
})
