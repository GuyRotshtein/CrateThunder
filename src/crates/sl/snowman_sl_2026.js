import {
  camouflages,
  decals,
  decorations,
  navalFlags,
  profileIcons,
  vehicles,
} from '../pools/snowman_sl_2026_rewards.js'
import { split } from '../split.js'

// The announcement only says "random wager" and "random order". These are the ones on
// the crate's contents list in the game.
const wagers = [
  { type: 'wager', name: 'Battle Victory' },
  { type: 'wager', name: 'Destroy 5 Units' },
  { type: 'wager', name: 'Destroy 10 Units' },
  { type: 'wager', name: 'Mission Maker' },
  { type: 'wager', name: 'The Best Squad' },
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
]

// The only boosters in player tallies of four earlier SL crates, with how many dropped:
// https://forum.warthunder.com/t/travel-suitcase-drop-chances-what-we-found/152701
const boosterSizes = [
  { percent: 20, matches: 10, chance: 1291 },
  { percent: 30, matches: 5, timeLimit: '1d', chance: 644 },
  { percent: 50, matches: 3, chance: 373 },
]

const smoke = { type: 'item', kind: 'Aerobatic smoke', name: 'New Year' }

// Turns a count from the tally of 8,260 rewards into a chance in percent.
const rate = (count) => (count / 8260) * 100

export default {
  name: 'Snowman',
  year: 2026,
  price: 60000,
  maxOpen: 20,
  // Gaijin published no chances. These come from a player tally, not from Gaijin.
  odds: 'estimated',
  source: 'https://forum.warthunder.com/t/the-snowman-for-silver-lions/372900',

  prizes: [
    {
      oneOf: [
        { chance: rate(899), type: 'silver', amount: 10000 },
        { chance: rate(890), type: 'silver', amount: 15000 },
        { chance: rate(728), type: 'silver', amount: 25000 },
        { chance: rate(341), type: 'silver', amount: 50000 },
        { chance: rate(144), type: 'silver', amount: 100000 },
        { chance: rate(44), type: 'silver', amount: 500000 },
        { chance: rate(23), type: 'silver', amount: 1000000 },

        ...split(rate(1190), wagers),
        ...split(rate(969), orders),
        { chance: rate(1705), type: 'booster', amount: 1, sizes: boosterSizes },

        // The tally has 1,126 backups in all. The split between sizes is a guess.
        { chance: rate(751), type: 'backup', amount: 1 },
        { chance: rate(281), type: 'backup', amount: 2 },
        { chance: rate(94), type: 'backup', amount: 3 },

        ...split(rate(77), decals),
        ...split(rate(43), decorations),
        ...split(rate(32), vehicles),
        ...split(rate(11), profileIcons),
        ...split(rate(1), camouflages),

        // Not in the tally. They get its remaining 37, which are 30 rewards of kinds
        // the Snowman doesn't have (such as loading screens) and 7 it doesn't list.
        ...split(rate(37), [smoke, ...navalFlags]),
      ],
    },
  ],
}
