export const balance = {
  startingBudget: 10,
  startingPublicTrust: 50,
  startingStress: 45,
  startingSectorSecurity: [1, 2] as const,
  teammateStarting: {
    steve: { trust: 40, strain: 35, skill: { response: 4, outreach: 2, analysis: 2 } },
    nadia: { trust: 50, strain: 20, skill: { response: 3, outreach: 4, analysis: 3 } },
    tomas: { trust: 50, strain: 20, skill: { response: 2, outreach: 2, analysis: 2 } },
  },
  effectSizes: {
    small: 5,
    medium: 10,
    large: 15,
    severe: 20,
  },
  // Months with monthly strain changes, conversations and pool events.
  activeMonths: { first: 2, last: 5 },
  quietMonthStrain: 5,
  quietMonthStress: 5,
  recommendationStrain: 5,
  stress: {
    // At this much stress the player is distracted, and a conversation builds less trust.
    distractedAt: 60,
    // At this much the player is too tired for the careful option. Event files spell the same number.
    carefulLostAt: 75,
    // At this much the player quits.
    burnoutAt: 100,
    // The top stress word on screen. This many month ends in a row there and the player resigns.
    limitAt: 70,
    limitMonths: 2,
  },
  conversation: {
    distractedTrust: 5,
    chosenTrust: 10,
    chosenStrain: 5,
    passedTrust: -3,
  },
  monthly: {
    leadStrain: 5,
    leadStrainWithDeputy: 0,
    deputyFromMonth: 3,
    trainedJuniorRelief: 5,
    trainedJuniorFromMonth: 4,
  },
  training: { response: 1 },
  // An incident handled by someone below this response skill escalates.
  incident: { coverResponse: 3, escalationStrain: 5, escalationStress: 10 },
  poolEventsPerGame: 2,
  // Checked at each month end. The incident lead resigns after this many month ends in a row near
  // breaking, or at once if trust is broken while worn out or worse.
  resignation: { nearBreakingStrain: 60, nearBreakingMonths: 3, brokenTrust: 20, brokenTrustStrain: 45 },
  // A choice that costs a teammate this much trust is shown as anger rather than worry.
  angryTrustFall: 10,
  // Month ends in a row after which a teammate other than the incident lead quits.
  quit: {
    nearBreakingStrain: 60,
    nearBreakingMonths: 2,
    // Broken trust (at or below departureTrust) while at least this strained, which is "worn".
    brokenTrustStrain: 45,
    brokenTrustMonths: 2,
  },
  // After a resignation, anyone with this little trust leaves too.
  departureTrust: 20,
  review: {
    firedBelowPublicTrust: 30,
    weakBelowPublicTrust: 45,
    confirmedAtPublicTrust: 50,
    // Average across the team, so neglecting people can't end in confirmation.
    confirmedAtTeamTrust: 45,
    // Anyone still here with less trust than this holds something against the player, usually public blame.
    aggrievedBelowTrust: 30,
    // Shortages force one sector to slip, so one exposed sector is not the player's failure.
    exposedSectorsAllowed: 1,
    // Anyone still here with this much strain is near breaking.
    nearBreakingStrain: 60,
    quotedCauses: 3,
  },
  // How much one point of each effect counts when the final review ranks choices.
  // Trust counts most, so the review doesn't quote the same big incident every game.
  reviewWeights: {
    publicTrust: 1,
    stress: 1,
    trust: 2,
    strain: 0.5,
    budget: 5,
    skill: 10,
    security: 5,
  },
  // Where the words in the side panel change. Each number starts the next word.
  display: {
    trust: [21, 35, 45, 60],
    strain: [30, 45, 60],
    stress: [40, 55, 70],
    publicTrust: [30, 45, 60, 75],
    teamTrust: [45],
  },
  saveVersion: 2,
} as const
