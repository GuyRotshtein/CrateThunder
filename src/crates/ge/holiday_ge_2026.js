import { holidayVehicles } from '../pools/holiday_ge_2026_vehicles.js'

export default {
  name: 'Holiday Box',
  year: 2026,
  image: 'holiday_ge_2026.png',
  price: 999,
  odds: 'official',
  source: 'https://warthunder.com/en/news/10406-shop-the-holiday-box-for-golden-eagles-en',

  prizes: [
    { oneOf: [{ type: 'premium', amount: 1 }] },
    { oneOf: [{ type: 'silver', amount: 120000 }] },
    {
      oneOf: [
        { chance: 15, type: 'premium', amount: 1 },
        { chance: 10, type: 'premium', amount: 3 },
        { chance: 5, type: 'premium', amount: 7 },
        { chance: 16, type: 'silver', amount: 100000 },
        { chance: 8, type: 'silver', amount: 250000 },
        { chance: 4, type: 'silver', amount: 500000 },
        { chance: 2, type: 'silver', amount: 1000000 },
        { chance: 20, type: 'booster', amount: 1, name: '+100% for 3 battles' },
        { chance: 20, type: 'backup', amount: 5 },
      ],
    },
    {
      chance: 15,
      guaranteedEvery: 14,
      oneOf: [
        { chance: 16, type: 'talisman', rank: 1 },
        { chance: 20, type: 'talisman', rank: 2 },
        { chance: 25, type: 'talisman', rank: 3 },
        { chance: 18, type: 'talisman', rank: 4 },
        { chance: 10, type: 'talisman', rank: 5 },
        { chance: 7, type: 'talisman', rank: 6 },
        { chance: 2, type: 'talisman', rank: 7 },
        { chance: 1, type: 'talisman', rank: 8 },
        { chance: 1, type: 'talisman', rank: 9 },
      ],
    },
    {
      chance: 15,
      guaranteedEvery: 14,
      oneOf: [
        { chance: 20, type: 'vehicle', rank: 1, from: holidayVehicles },
        { chance: 20, type: 'vehicle', rank: 2, from: holidayVehicles },
        { chance: 20, type: 'vehicle', rank: 3, from: holidayVehicles },
        { chance: 20, type: 'vehicle', rank: 4, from: holidayVehicles },
        { chance: 10, type: 'vehicle', rank: 5, from: holidayVehicles },
        { chance: 7, type: 'vehicle', rank: 6, from: holidayVehicles },
        { chance: 2, type: 'vehicle', rank: 7, from: holidayVehicles },
        { chance: 1, type: 'vehicle', rank: 8, from: holidayVehicles },
      ],
    },
  ],

  milestones: [
    { crates: 3, name: '“Looking into 2027” decal' },
    { crates: 5, name: '“Snowman head” decoration' },
    { crates: 7, name: '“Sparkling garland” profile icon frame' },
    { crates: 10, name: '“Carrier-based Santa” profile background' },
  ],
}
