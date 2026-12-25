import { eventSchema } from '../schema'

export default eventSchema.parse({
  id: 'supplier-outage',
  status: 'draft',
  kind: 'story',
  title: 'The supplier goes dark',
  when: { month: [3, 3] },
  cast: { lead: 'incidentLead', partner: 'partnerLead' },
  text: 'Monday, 06:10. Castellan Data Services, which runs records and payroll for the county hospital group and most school districts, has taken itself offline after an intrusion. Wards cannot see staff schedules. Payday for teachers is in 72 hours.\n\nCastellan can restore only one customer group at a time, and the other will wait at least two weeks. {partner} knows the people who decide the order. {lead} is busy checking whether the intruder got any further than the supplier.\n\nThere is one other way: move the team that watches the government agencies across to help stand up both by hand.',
  choices: [
    {
      id: 'hospitals-first',
      label: 'Push for the hospitals first',
      tradeoff: 'Patient care comes first. The schools wait, and {partner} has to tell them.',
      result: 'The hospital group is back within days. The school districts run payroll from last month\'s spreadsheet and get it wrong for some hundreds of people. {partner} takes those calls, and does not quite forgive you for the order of the list.',
      cause: 'You put the hospitals ahead of the schools when a supplier went down.',
      effects: [
        { type: 'publicTrust', size: '-small', if: { sectors: [{ sector: 'schools', below: 2 }] } },
        { type: 'security', sector: 'schools', amount: -1 },
        { type: 'strain', who: 'partner', size: 'small' },
        { type: 'busy', who: 'partner' },
        { type: 'trust', who: 'partner', size: '-small' },
      ],
    },
    {
      id: 'schools-first',
      label: 'Push for the schools first',
      tradeoff: 'Teachers get paid on time. The public will ask why hospitals waited.',
      result: 'Payroll goes out on time. The hospital group spends two weeks building staff schedules on whiteboards and cancels clinics it cannot staff. {partner} thinks you listened, and the Courier thinks you chose badly.',
      cause: 'You put the schools ahead of the hospitals when a supplier went down.',
      effects: [
        { type: 'publicTrust', size: '-small', if: { sectors: [{ sector: 'hospitals', below: 2 }] } },
        { type: 'security', sector: 'hospitals', amount: -1 },
        { type: 'strain', who: 'partner', size: 'small' },
        { type: 'busy', who: 'partner' },
        { type: 'trust', who: 'partner', size: 'small' },
        { type: 'publicTrust', size: '-small' },
      ],
    },
    {
      id: 'borrow-agency-cover',
      label: 'Move the agency watch team across',
      tradeoff: 'Hospitals and schools both stay up. The agencies go unwatched, and you cover the nights.',
      result: 'Both get through on manual workarounds. For two weeks nobody is properly watching the agency systems, and you take the overnight alerts yourself, reading what you can. A backlog builds that nobody will ever quite clear.',
      cause: 'You stripped the watch on the agencies to cover a supplier outage.',
      effects: [
        { type: 'publicTrust', size: '-small', if: { sectors: [{ sector: 'agencies', below: 2 }] } },
        { type: 'security', sector: 'agencies', amount: -1 },
        { type: 'stress', size: 'small' },
        { type: 'trust', who: 'lead', size: '-small' },
      ],
    },
  ],
})
