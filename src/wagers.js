// What the info card of each wager shows. Wagers that aren't here, and parts that are
// left out, don't show on the card. Copy 'Battle Victory' to fill in another one.
//
// 'Battle Victory' and 'Wing Breaker' are copied from the game. The conditions of the
// others come from https://wiki.warthunder.com/Awards, and their stages and rewards are
// still missing.

const REQUIREMENTS = [
  'At least one vehicle of the rank III-IX in crew slots',
  'Vehicles maximum rank in crew slots: IX',
  'Except the modes: PvE',
  'Game modes: Random Battles',
]

export const wagers = {
  'Battle Victory': {
    maxStage: 10,
    failedBattles: 3,
    stake: [0, 10000],
    condition: 'Achieve victory in battle',
    singleBattle: true,
    // [at min. stake, at max. stake] for stage 1, 2, 3 and so on, in Silver Lions.
    rewards: [
      [5000, 10000],
      [12500, 25000],
      [25000, 50000],
      [37500, 75000],
      [50000, 100000],
      [62500, 125000],
      [75000, 150000],
      [87500, 175000],
      [100000, 200000],
      [125000, 250000],
    ],
    requirements: REQUIREMENTS,
  },
  'Hero of the Sky': {
    condition: 'Get the “Hero of the Sky” award: destroy the most aircraft in an air battle, at least 12',
  },
  'Mission Maker': {
    condition: 'Get both “First strike” and “Final blow” in one battle',
  },
  'The Best Squad': {
    condition: 'Get “The Best Squad” award: earn more squad streaks than the other squads',
  },
  'Wing Breaker': {
    maxStage: 3,
    failedBattles: 3,
    stake: [0, 10000],
    condition: 'Achieve: Wing Breaker',
    singleBattle: true,
    rewards: [
      [50000, 100000],
      [100000, 200000],
      [150000, 300000],
    ],
    requirements: REQUIREMENTS,
  },
  Wingman: {
    condition: 'Get the “Wingman” award: have the most assists in a battle, at least 8',
  },
}
