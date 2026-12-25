import {
  camouflages,
  decals,
  decorations,
  navalFlags,
  profileIcons,
  vehicles,
} from '../pools/snowman_sl_2026_rewards.js'
import { split } from '../split.js'

// The announcement only says "random wager" and "random order", so these are the
// types that have an icon in src/icons.
const wagers = [
  { type: 'wager', name: 'Battle Victory' },
  { type: 'wager', name: 'Commander Golden Battles' },
  { type: 'wager', name: 'Destroy 5 Units' },
  { type: 'wager', name: 'Destroy 10 Units' },
  { type: 'wager', name: 'Golden Battles' },
  { type: 'wager', name: 'Hero of the Sky' },
  { type: 'wager', name: 'Mission Maker' },
  { type: 'wager', name: 'Officer Golden Battles' },
  { type: 'wager', name: 'Rookie Golden Battles' },
  { type: 'wager', name: 'The Best Squad' },
  { type: 'wager', name: 'Thunderer' },
  { type: 'wager', name: 'Unstoppable' },
  { type: 'wager', name: 'Wing Breaker' },
  { type: 'wager', name: 'Wingman' },
]

const orders = [
  { type: 'order', name: 'AAA' },
  { type: 'order', name: 'Antimech' },
  { type: 'order', name: 'Avenger' },
  { type: 'order', name: 'Be the Best!' },
  { type: 'order', name: 'Blind Hunt' },
  { type: 'order', name: 'Domination' },
  { type: 'order', name: 'Jack of All Trades' },
  { type: 'order', name: 'Multistrike' },
]

export default {
  name: 'Snowman',
  year: 2026,
  price: 60000,
  // Gaijin published the contents but no chances, so every chance here is a guess.
  odds: 'estimated',
  source: 'https://forum.warthunder.com/t/the-snowman-for-silver-lions/372900',

  prizes: [
    {
      oneOf: [
        ...split(10, wagers),
        ...split(10, orders),

        // Published only as "10,000 to 1,000,000".
        { chance: 12, type: 'silver', amount: 10000 },
        { chance: 8, type: 'silver', amount: 20000 },
        { chance: 6, type: 'silver', amount: 50000 },
        { chance: 3, type: 'silver', amount: 100000 },
        { chance: 0.8, type: 'silver', amount: 500000 },
        { chance: 0.2, type: 'silver', amount: 1000000 },

        { chance: 12, type: 'booster', amount: 1, name: 'Research Points' },
        { chance: 12, type: 'booster', amount: 1, name: 'Silver Lions' },
        { chance: 8, type: 'backup', amount: 1 },
        { chance: 3, type: 'backup', amount: 2 },
        { chance: 1, type: 'backup', amount: 3 },

        ...split(6, decals),
        ...split(4, decorations),
        ...split(1.4, profileIcons),
        ...split(1, camouflages),
        ...split(0.5, navalFlags),
        { chance: 0.5, type: 'item', kind: 'Aerobatic smoke', name: 'New Year' },
        ...split(0.6, vehicles),
      ],
    },
  ],
}
