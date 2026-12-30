// What the info card of each order shows. Anything left out doesn't show on the card.
//
// Avenger and Domination are copied from the game. The others come from
// https://old-wiki.warthunder.com/Orders and https://wikiwiki.jp/warthunder/Order, whose
// numbers for Avenger match the game.
//
// `icon` is the picture in src/icons/orders that goes on the star. Avenger, Blind Hunt,
// Domination and Jack of All Trades are as seen in the game. The others follow from the
// names of the game's files and the six icons in https://warthunder.com/en/news/4001--en.
// Multistrike got the one that was left, so it's a guess.
const FIVE_MINUTES = [['Duration', '5m']]
const MARKED_TARGETS = [
  ['Time for each target', '2m'],
  ['Maximum targets', '5'],
  ['Duration', '6m'],
]

export const orders = {
  AAA: {
    icon: 'items_orders_ace',
    text: 'Destroy enemy aircraft. They give three times the Silver Lions while the order is active.',
    details: FIVE_MINUTES,
    activation: '30s',
  },
  Antimech: {
    icon: 'items_orders_bomberman',
    text: 'Destroy enemy ground vehicles. They give three times the Silver Lions while the order is active.',
    details: FIVE_MINUTES,
    activation: '30s',
  },
  Avenger: {
    icon: 'items_orders_revenge',
    text: 'Destroy marked units in given amount of time. The player which has destroyed a target becomes the next target itself. The award is given for each destroyed vehicle independently.',
    details: MARKED_TARGETS,
    // In Silver Lions.
    award: { arcade: 3000, realistic: 5000 },
    activation: '30s',
  },
  'Be the Best!': {
    icon: 'items_orders_score',
    text: 'Get the highest score while the order is active.',
    details: FIVE_MINUTES,
    award: { arcade: 10000, realistic: 15000 },
    activation: '30s',
  },
  'Blind Hunt': {
    icon: 'items_orders_rus_roulette',
    text: 'Destroy marked units in given amount of time. The award is given for each destroyed vehicle.',
    details: MARKED_TARGETS,
    award: { arcade: 3000, realistic: 5000 },
    activation: '30s',
  },
  Domination: {
    icon: 'items_orders_streaks_master',
    text: 'Be first to destroy several enemies without losing your vehicle. Only player vehicles are counted.',
    details: [
      ['Number of enemies destroyed', '3'],
      ['Duration', '5m'],
    ],
    award: { arcade: 10000, realistic: 15000 },
    activation: '30s',
  },
  'Jack of All Trades': {
    icon: 'items_orders_universal',
    text: 'Be the first to destroy enemies of 3 different classes.',
    details: FIVE_MINUTES,
    award: { arcade: 10000, realistic: 15000 },
    activation: '30s',
  },
  Multistrike: {
    icon: 'items_orders_rocketman',
    text: 'Be the first to destroy 3 enemies in a row.',
    details: FIVE_MINUTES,
    award: { arcade: 10000, realistic: 15000 },
    activation: '30s',
  },
}
