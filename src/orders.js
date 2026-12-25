// What the info card of each order says. From https://old-wiki.warthunder.com/Orders
// and https://wikiwiki.jp/warthunder/Order, so amounts may have changed since.
const MOST = 'Reward: 10,000 SL in Arcade Battles or 15,000 SL in Realistic Battles.'
const EACH =
  'Reward for each one: 3,000 SL in Arcade Battles or 5,000 SL in Realistic Battles.'

export const orders = {
  AAA: 'Destroy enemy aircraft. They give three times the Silver Lions while the order is active.',
  Antimech:
    'Destroy enemy ground vehicles. They give three times the Silver Lions while the order is active.',
  Avenger: `Destroy the marked enemy. Whoever destroys it becomes the next target. ${EACH}`,
  'Be the Best!': `Get the highest score while the order is active. ${MOST}`,
  'Blind Hunt': `Destroy the marked enemies. ${EACH}`,
  Domination: `Be the first to destroy 3 enemies without losing your own vehicle. ${MOST}`,
  'Jack of All Trades': `Be the first to destroy enemies of 3 different classes. ${MOST}`,
  Multistrike: `Be the first to destroy 3 enemies in a row. ${MOST}`,
}
