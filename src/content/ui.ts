// Text shown by the screens themselves. Event text lives in ./events.

export const intro = {
  /** The game's name, carried by the logo. */
  title: 'Cyber Command',
  pages: [
    {
      heading: 'Your first day',
      paragraphs: [
        'The national cyber office has a new director. You.',
        'The last one left in a hurry. You inherit a small team, a thin budget, and three sectors to protect: hospitals, schools and government agencies. Nobody can tell you how safe any of them are.',
        'The sectors run their own systems. When something goes badly wrong they call your office, and you answer for the advice you give.',
      ],
      button: 'Next',
    },
    {
      heading: 'Six months to prove it',
      paragraphs: [
        'Steve has led the incident desk for longer than the office has had its current name. Nadia keeps the partners talking to you. Tomas joined last spring and still writes everything down.',
        'You have six months of probation. Then the board decides whether you stay. It will ask how safe the sectors are, whether the public trusts you, who is still on your team and how they are holding up.',
        'Every choice costs something: money, goodwill, your own nerves, or somebody on your team.',
      ],
      button: 'Take the job',
    },
  ],
}

/** Fills {unfunded} in the briefings: what the month 2 budget left out. */
export const unfunded = {
  hospitals: 'The hospitals.',
  schools: 'The schools.',
  deputy: 'The deputy.',
}

/** `withoutLead` replaces the paragraphs once the incident lead has gone. */
export const briefings: Record<number, { title: string; paragraphs: string[]; withoutLead?: string[] }> = {
  1: {
    title: 'Month 1: Arrival',
    paragraphs: [
      'Your pass does not work yet, so {lead} lets you in through the loading door. The office is one long room with a wall of screens, two of them dark, and a kettle that everyone is very protective of.',
      'There is a folder on your desk marked HANDOVER. It holds a parking form and a single page of notes. The last line reads: "Ask the team. They know."',
      'You were going to spend the day reading. The phones have other ideas.',
    ],
  },
  2: {
    title: 'Month 2: The money',
    paragraphs: [
      'The first month is behind you and the finance office has found you. Your budget is limited, and no more is coming this year.',
      '{partner} has started leaving notes on your desk: who called, who did not, who sounded tired. {lead} has started arriving before the cleaners.',
      'This month you decide what gets protected and what waits.',
    ],
    withoutLead: [
      'The first month is behind you and the finance office has found you. Your budget is limited, and no more is coming this year.',
      '{partner} has started leaving notes on your desk: who called, who did not, who sounded tired. The desk by the wall of screens is empty.',
      'This month you decide what gets protected and what waits.',
    ],
  },
  3: {
    title: 'Month 3: Cover',
    paragraphs: [
      'Halfway to the review. The programs you chose are under way, which mostly means meetings. The ones you did not choose are not mentioned, which is worse.',
      '{junior} has found a training course and printed the page about it. {lead} has leave booked. Both of these are good things. It is only that they fall in the same weeks.',
      'An on-call rotation is a promise about who will answer the phone at three in the morning. This month you find out what yours is worth.',
    ],
    withoutLead: [
      'Halfway to the review. The programs you chose are under way, which mostly means meetings. The ones you did not choose are not mentioned, which is worse.',
      '{junior} has found a training course and printed the page about it. The on-call rotation has a hole in it that used to be one person wide.',
      'An on-call rotation is a promise about who will answer the phone at three in the morning. This month you find out what yours is worth.',
    ],
  },
  4: {
    title: 'Month 4: Exposure',
    paragraphs: [
      'The board chair has asked for "an informal update", which nobody believes is informal. Two reporters now have your direct number.',
      'Traffic on the agency networks has looked odd for a week. Nothing anyone can name. {lead} keeps the graph open on a second screen and does not comment on it.',
      'If something is going to happen before your review, this is when people will see how you handle it.',
    ],
    withoutLead: [
      'The board chair has asked for "an informal update", which nobody believes is informal. Two reporters now have your direct number.',
      'Traffic on the agency networks has looked odd for a week. Nothing anyone can name. The person who would have spotted it first no longer works here.',
      'If something is going to happen before your review, this is when people will see how you handle it.',
    ],
  },
  5: {
    title: 'Month 5: The gap',
    paragraphs: [
      'Everyone outside this room has begun to talk about your review as if the result were known. Everyone inside it has become very careful.',
      'Three months ago you left something unfunded. {unfunded} It is reasonable to assume that someone else has noticed too. Last month you left a door open as well, and nobody has said the visitor went home.',
      'Watch the people as closely as the screens. The quiet ones are not always fine.',
    ],
  },
  6: {
    title: 'Month 6: The review',
    paragraphs: [
      'The board meets at the end of the week. There is a room booked, a jug of water ordered, and your name on an agenda between parking and pensions.',
      'You have done what you have done. The month still has one more thing in it before anyone reads your record.',
    ],
  },
}

export const conversationPicker = {
  title: 'One conversation',
  paragraphs: [
    'The day is nearly done. There is time to sit down properly with one person. The others will notice who it was, and who it was not.',
  ],
}

export const roleNames = {
  incidentLead: 'Incident lead',
  partnerLead: 'Partner relations',
  junior: 'Junior responder',
}

export const sectorNames = {
  hospitals: 'Hospitals',
  schools: 'Schools',
  agencies: 'Government agencies',
}

/** Index 0 is security level 1. */
export const sectorWords = ['Exposed', 'Patchy', 'Solid']

/** One word per band, lowest first. The bands are in balance.ts. */
export const words = {
  trust: ['Broken', 'Wary', 'Guarded', 'Steady', 'Strong'],
  strain: ['Rested', 'Tired', 'Worn out', 'Near breaking'],
  stress: ['Calm', 'Tense', 'Frayed', 'At your limit'],
  publicTrust: ['Collapsing', 'Shaky', 'Mixed', 'Good', 'High'],
  teamTrust: ['Not with you', 'With you'],
}

export const monthEnd = {
  title: 'Month {month} ends',
  quiet: 'A month without much to report. Those are rarer than you think.',
  publicUp: 'The public thinks a little better of the office.',
  publicDown: 'The public thinks a little worse of the office.',
  stressUp: 'You are carrying more than you were.',
  stressDown: 'You slept better by the end of it.',
  quit: '{name} has quit.',
  sectorUp: '{sector} are better protected.',
  sectorDown: '{sector} are more exposed.',
  trained: '{name} is back from the course, and sharper for it.',
}

/** Added to a conversation held while too stressed to do it justice. */
export const conversationDistracted = 'Your mind was elsewhere for much of it, and it showed. It did less than it could have.'

/** Game over: the player resigns under the workload. There is no verdict. */
export const burnout = {
  title: 'Game over: you resign',
  paragraphs: [
    'You ask the board chair for ten minutes. You apologize to the board and resign: the workload has proven too much for you to bear.',
    'Before you clear your desk, you write down what you wish someone had told you.',
  ],
}

/** The advice left behind. Lines with a condition appear only when it is true. */
export const memo = {
  heading: 'Memo to the next CISO',
  deputy: 'Fund a deputy for the incident lead. One person cannot be the only one rung at night.',
  sector: '{sector} are still exposed. Start there.',
  gone: '{name} has left. Find out why before you hire anyone.',
  // Used instead when more than one has gone.
  goneSeveral: 'I lost good people. Find out why they left before you hire replacements.',
  worn: '{name} is worn out. Give {name} time off before you ask for anything more.',
  always: [
    'Say what will not get done, early and in writing. The board cannot fund a gap it has not been shown.',
    'Guard your own sleep. I did not, and the team paid for it before the board noticed.',
  ],
}

/** Game over: everyone on the team has resigned. */
export const teamGone = {
  title: 'Game over: your team has quit',
  paragraphs: [
    'The last desk is cleared. There is nobody left to answer the phone at night, and no office to run without them.',
    'The board chair does not wait for your probation review.',
  ],
}

export const verdicts = {
  confirmed: {
    title: 'Confirmed',
    paragraphs: [
      'The chair closes the folder and asks whether you have plans for next year. It is the closest this board comes to applause.',
      'Most of what matters is holding, the public is behind you, and the people who started with you are still answering when you call.',
    ],
  },
  extended: {
    title: 'Probation extended',
    paragraphs: [
      'The board would like another six months before deciding. The chair calls this a vote of confidence and does not meet your eye while saying it.',
    ],
  },
  fired: {
    title: 'Dismissed',
    paragraphs: [
      'The chair thanks you for your service before you have sat down. There is a box by your desk when you get back.',
      'They will appoint someone else, who will find a folder marked HANDOVER and very little inside it.',
    ],
  },
}

/** Closes the "extended" verdict with the one thing that held the player back. */
export const pause = {
  public: 'What gave them pause was the public, who are not yet sure your office can be trusted.',
  /** Nothing is wrong, but public trust falls just short of confirmation. */
  almost: 'What gave them pause was the public: almost on your side, and not quite there.',
  exposed: 'What gave them pause was the sectors still exposed: {names}.',
  left: 'What gave them pause was the empty chair where {names} used to sit.',
  leftSeveral: 'What gave them pause was the empty chairs where {names} used to sit.',
  team: 'What gave them pause was your team: still here, and no longer quite with you.',
  worn: 'What gave them pause was {names}, worn to the edge and still at work.',
  aggrieved: 'What gave them pause was {names}, still at work and not ready to forgive you.',
}

/** Says why the player was dismissed: one sentence for each problem the board found. */
export const dismissal = {
  one: 'The letter on top of it gives one reason.',
  several: 'The letter on top of it gives the reasons.',
  public: 'You lost the public\'s trust.',
  /** Low, but not low enough to end it alone. */
  publicWeak: 'The public was losing trust in you.',
  exposed: 'You left {names} exposed.',
  left: 'You lost {names}.',
  team: 'You lost the trust of your team.',
  worn: 'You wore {names} to the edge.',
  aggrieved: 'You broke faith with {names}.',
}

export const reviewText = {
  /** Closes the review when someone has left or the sectors are badly exposed. */
  wrongThing: 'As you leave, a message arrives from an unknown sender. It has no subject line, one screenshot of your own staff directory and five words: "You fixed the wrong thing."',
  causes: 'What the board remembers',
  publicCauses: 'What cost you the public\'s trust',
  sectors: 'Where each sector stands',
  sectorLine: '{sector}: {level}.',
  left: '{name} is no longer on the team.',
}

/** How a portrait is described to someone who cannot see it. */
export const moodWords = {
  rested: 'rested',
  stretched: 'tired',
  'worn-out': 'worn out',
  worried: 'worried',
  angry: 'angry',
  proud: 'proud',
  left: 'has left',
}

/** What a teammate's card says in words. Trust and energy changes are arrows with spoken labels. */
export const reactionText = {
  skillUp: 'Learned something',
  left: 'Has left',
  state: 'Trust in you: {trust}. Energy: {strain}.',
}

/** What an arrow on a portrait card says to someone who cannot see it. */
export const changeWords = { up: '{label} up', down: '{label} down', fell: '{label} down sharply' }

export const labels = {
  month: 'Month {month} of 6',
  team: 'Your team',
  sectors: 'Sectors',
  budget: 'Budget',
  publicTrust: 'Public trust',
  stress: 'Your stress',
  teamTrust: 'Team as a whole',
  trust: 'Trust in you',
  trustShort: 'Trust',
  energy: 'Energy',
  unknown: 'Unknown',
  away: 'Away training',
  left: 'Has left',
  cost: 'Costs {cost} budget',
  unaffordable: 'Costs {cost} budget. You have {budget}.',
  tooTired: 'You\'re too tired for this.',
  continue: 'Continue',
  newGame: 'New game',
  confirmNewGame: 'Yes, start over',
  keepPlaying: 'Keep playing',
}
