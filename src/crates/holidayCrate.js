import { holidayVehicles } from './holidayVehicles.js'

// Odds are the official ones, in percent:
// https://warthunder.com/en/news/9299-the-holiday-crate-for-golden-eagles-en
export const holidayCrate = {
  name: 'Holiday Crate',
  image: '/crates/holiday-crate.svg',
  price: 999,
  source: 'https://warthunder.com/en/news/9299-the-holiday-crate-for-golden-eagles-en',

  // Every crate contains all of these.
  guaranteed: [
    { type: 'premium', amount: 1 },
    { type: 'silver', amount: 120000 },
  ],

  // Every crate also contains exactly one of these.
  bonus: [
    { chance: 15, type: 'premium', amount: 1 },
    { chance: 10, type: 'premium', amount: 3 },
    { chance: 5, type: 'premium', amount: 7 },
    { chance: 16, type: 'silver', amount: 100000 },
    { chance: 8, type: 'silver', amount: 250000 },
    { chance: 4, type: 'silver', amount: 500000 },
    { chance: 2, type: 'silver', amount: 1000000 },
    { chance: 20, type: 'booster', amount: 1 },
    { chance: 20, type: 'backup', amount: 5 },
  ],

  // Each of these is rolled separately, and drops at least once every
  // `guaranteedEvery` crates.
  talisman: {
    chance: 15,
    guaranteedEvery: 14,
    ranks: [
      { rank: 1, chance: 16 },
      { rank: 2, chance: 20 },
      { rank: 3, chance: 25 },
      { rank: 4, chance: 18 },
      { rank: 5, chance: 10 },
      { rank: 6, chance: 7 },
      { rank: 7, chance: 3 },
      { rank: 8, chance: 1 },
    ],
  },
  vehicle: {
    chance: 15,
    guaranteedEvery: 14,
    ranks: [
      { rank: 1, chance: 20 },
      { rank: 2, chance: 20 },
      { rank: 3, chance: 20 },
      { rank: 4, chance: 20 },
      { rank: 5, chance: 10 },
      { rank: 6, chance: 7 },
      { rank: 7, chance: 3 },
    ],
    pool: holidayVehicles,
  },

  // One-time rewards for the total number of crates opened.
  milestones: [
    { crates: 3, name: '“Looking into 2025” decal' },
    { crates: 5, name: '“Mini Christmas Tree” decoration' },
    { crates: 7, name: '“New Year’s forest (2024)” profile background' },
    { crates: 10, name: '“Christmas (2024)” profile icon frame' },
  ],
}
