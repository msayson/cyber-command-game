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
  quietMonthStrain: 5,
  quietMonthStress: 5,
  conversation: {
    chosenTrust: 10,
    chosenStrain: 5,
    passedTrust: -3,
  },
  monthly: {
    strainWithoutDeputy: 5,
    strainWithDeputy: 0,
  },
  saveVersion: 1,
} as const
