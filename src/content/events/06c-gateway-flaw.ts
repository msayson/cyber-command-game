import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'gateway-flaw',
  status: 'draft',
  kind: 'story',
  title: 'Three doors, two people',
  when: { month: [4, 4] },
  cast: { lead: 'incidentLead', partner: 'partnerLead', junior: 'junior' },
  text: 'A flaw in a widely used remote-access gateway is being exploited now. The hospital group, the school districts and two government agencies all run it. A fix exists, but applying it means taking remote access down, and none of them wants to go first.\n\n{lead} is deep in the logs looking for anyone already inside. That leaves {partner}, who can talk one organization into shutting its door tonight, and {junior}, who can sit with one technical team and do the work beside them.\n\nThat is two. There are three.',
  variants: [
    { if: { facts: ['lead.quit'] }, text: 'A flaw in a widely used remote-access gateway is being exploited now. The hospital group, the school districts and two government agencies all run it. A fix exists, but applying it means taking remote access down, and none of them wants to go first.\n\nThere is nobody left who can hunt through the logs as well as hold a door. You have {partner}, who can talk one organization into shutting its door tonight, and {junior}, who can sit with one technical team and do the work beside them.\n\nThat is two. There are three.' },
  ],
  choices: [
    {
      id: 'leave-hospitals',
      label: 'Leave the hospitals to manage alone',
      tradeoff: '{partner} has to explain it to the hospitals.',
      result: '{partner} gets the agencies to shut remote access by nine. {junior} patches the school gateway with their technician and checks it twice. The hospital group schedules the fix for after the weekend. By Sunday someone else has used the door.',
      cause: 'You left the hospitals to fix an exploited gateway on their own.',
      variants: [
        {
          if: { people: [{ who: 'junior', stat: 'response', below: 3 }] },
          result: '{partner} gets the agencies to shut remote access by nine. {junior} fumbles the school fix and has to call the desk twice. The hospital group schedules its own for after the weekend. By Sunday someone else has used that door.',
        },
      ],
      effects: [
        { type: 'remember', fact: 'hospitals_left_open' },
        { type: 'publicTrust', size: '-small', if: { sectors: [{ sector: 'hospitals', below: 2 }] } },
        { type: 'security', sector: 'hospitals', amount: -1 },
        { type: 'strain', who: 'partner', size: 'small' },
        { type: 'busy', who: 'partner' },
        { type: 'strain', who: 'junior', size: 'small' },
        { type: 'busy', who: 'junior' },
        { type: 'publicTrust', size: '-small', if: { people: [{ who: 'junior', stat: 'response', below: 3 }] } },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
    {
      id: 'leave-schools',
      label: 'Leave the schools to manage alone',
      tradeoff: '{junior} had wanted the school job.',
      result: '{partner} talks the hospital group into an overnight shutdown. {junior} patches the agency gateway cleanly. The school districts have one technician between them, on vacation. By Sunday someone else has used the door.',
      cause: 'You left the schools to fix an exploited gateway on their own.',
      variants: [
        {
          if: { people: [{ who: 'junior', stat: 'response', below: 3 }] },
          result: '{partner} talks the hospital group into an overnight shutdown. {junior} gets the agency fix half right and it is redone on Saturday. The school districts have one technician between them, on vacation. By Sunday someone else has used that door.',
        },
      ],
      effects: [
        { type: 'remember', fact: 'schools_left_open' },
        { type: 'publicTrust', size: '-small', if: { sectors: [{ sector: 'schools', below: 2 }] } },
        { type: 'security', sector: 'schools', amount: -1 },
        { type: 'strain', who: 'partner', size: 'small' },
        { type: 'busy', who: 'partner' },
        { type: 'strain', who: 'junior', size: 'small' },
        { type: 'busy', who: 'junior' },
        { type: 'publicTrust', size: '-small', if: { people: [{ who: 'junior', stat: 'response', below: 3 }] } },
        { type: 'trust', who: 'junior', size: '-small' },
      ],
    },
    {
      id: 'leave-agencies',
      label: 'Leave the agencies to manage alone',
      tradeoff: 'Hospitals and schools are what people notice.',
      result: '{partner} gets the hospital group to shut remote access and {junior} patches the school gateway. The public sees patients and pupils looked after. The agencies hold a meeting about it on Monday, which is two days too late.',
      cause: 'You left the agencies to fix an exploited gateway on their own.',
      variants: [
        {
          if: { people: [{ who: 'junior', stat: 'response', below: 3 }] },
          result: '{partner} gets the hospital group to shut remote access and {junior} struggles through the school fix with help on the phone. The agencies hold a meeting about theirs on Monday, which is two days too late.',
        },
      ],
      effects: [
        { type: 'remember', fact: 'agencies_left_open' },
        { type: 'publicTrust', size: '-small', if: { sectors: [{ sector: 'agencies', below: 2 }] } },
        { type: 'security', sector: 'agencies', amount: -1 },
        { type: 'strain', who: 'partner', size: 'small' },
        { type: 'busy', who: 'partner' },
        { type: 'strain', who: 'junior', size: 'small' },
        { type: 'busy', who: 'junior' },
        { type: 'publicTrust', size: '-small', if: { people: [{ who: 'junior', stat: 'response', below: 3 }] } },
        { type: 'publicTrust', size: 'small' },
        { type: 'trust', who: 'partner', size: '-small' },
        { type: 'trust', who: 'junior', size: '-small' },
      ],
    },
  ],
})
