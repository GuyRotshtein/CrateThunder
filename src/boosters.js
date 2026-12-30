import { pickWeighted } from './pickWeighted.js'

// The `chance` numbers are relative: a booster with chance 10 is twice as likely as
// one with chance 5. They don't have to add up to 100.

// From player tallies of four SL crates (1,623 RP and 685 SL boosters):
// https://forum.warthunder.com/t/travel-suitcase-drop-chances-what-we-found/152701
export const boosterCurrencies = [
  { currency: 'RP', chance: 70 },
  { currency: 'SL', chance: 30 },
]

// The sizes for crates that don't list their own, and how many matches each lasts. The
// chances here are a guess: the bigger the booster, the rarer it is.
export const boosterSizes = [
  { percent: 5, matches: 20, chance: 16 },
  { percent: 10, matches: 10, chance: 16 },
  { percent: 15, matches: 10, chance: 14 },
  { percent: 20, matches: 10, chance: 14 },
  { percent: 25, matches: 5, chance: 12 },
  { percent: 50, matches: 3, chance: 10 },
  { percent: 75, matches: 2, chance: 6 },
  { percent: 100, matches: 1, chance: 5 },
  { percent: 150, matches: 1, chance: 3 },
  { percent: 200, matches: 1, chance: 2 },
  { percent: 300, matches: 1, chance: 1 },
  { percent: 400, matches: 1, chance: 0.6 },
  { percent: 500, matches: 1, chance: 0.4 },
]

// Fills in whatever the crate file leaves open: the currency, and the size together
// with its number of matches. The item keeps its own chance, which is the chance of
// getting any booster.
export function pickBooster({ sizes = boosterSizes, ...item }, random) {
  const currency = item.currency ?? pickWeighted(boosterCurrencies, random).currency
  const { percent, matches, timeLimit } = item.percent ? item : pickWeighted(sizes, random)
  return { ...item, currency, percent, matches, timeLimit }
}
