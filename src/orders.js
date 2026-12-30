// What the info card of each order shows. Anything left out doesn't show on the card.
//
// Avenger is copied from the game. The others come from
// https://old-wiki.warthunder.com/Orders and https://wikiwiki.jp/warthunder/Order, whose
// numbers for Avenger match the game.
const FIVE_MINUTES = [['Duration', '5m']]
const MARKED_TARGETS = [
  ['Time for each target', '2m'],
  ['Maximum targets', '5'],
  ['Duration', '6m'],
]

export const orders = {
  AAA: {
    text: 'Destroy enemy aircraft. They give three times the Silver Lions while the order is active.',
    details: FIVE_MINUTES,
    activation: '30s',
  },
  Antimech: {
    text: 'Destroy enemy ground vehicles. They give three times the Silver Lions while the order is active.',
    details: FIVE_MINUTES,
    activation: '30s',
  },
  Avenger: {
    text: 'Destroy marked units in given amount of time. The player which has destroyed a target becomes the next target itself. The award is given for each destroyed vehicle independently.',
    details: MARKED_TARGETS,
    // In Silver Lions.
    award: { arcade: 3000, realistic: 5000 },
    activation: '30s',
    notes: [
      'Affects players of both teams.',
      'The item will be returned if the battle ends before the order expiration.',
    ],
  },
  'Be the Best!': {
    text: 'Get the highest score while the order is active.',
    details: FIVE_MINUTES,
    award: { arcade: 10000, realistic: 15000 },
    activation: '30s',
  },
  'Blind Hunt': {
    text: 'Destroy marked units in given amount of time. The award is given for each destroyed vehicle.',
    details: MARKED_TARGETS,
    award: { arcade: 3000, realistic: 5000 },
    activation: '30s',
  },
  Domination: {
    text: 'Be the first to destroy 3 enemies without losing your own vehicle.',
    award: { arcade: 10000, realistic: 15000 },
  },
  'Jack of All Trades': {
    text: 'Be the first to destroy enemies of 3 different classes.',
    details: FIVE_MINUTES,
    award: { arcade: 10000, realistic: 15000 },
    activation: '30s',
  },
  Multistrike: {
    text: 'Be the first to destroy 3 enemies in a row.',
    details: FIVE_MINUTES,
    award: { arcade: 10000, realistic: 15000 },
    activation: '30s',
  },
}
