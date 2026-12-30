import { skinTrophyVehicles } from '../pools/skin_trophy_vehicles.js'
import { aircraftSkins, groundSkins } from '../pools/wtcs_trophy_7_skins.js'
import { split } from '../split.js'

export default {
  name: 'WTCS Trophy VII',
  year: 2026,
  date: '2026-12-03',
  // Gaijin published no chances, only that a vehicle is rarer than a skin. The 1% is a guess.
  odds: 'estimated',
  source:
    'https://warthunder.com/en/news/10356-market-40-new-camouflages-now-available-in-the-wtcs-trophy-vii-en',

  prizes: [
    {
      oneOf: [
        ...split(99, [...aircraftSkins, ...groundSkins]),
        ...split(1, skinTrophyVehicles),
      ],
    },
  ],
}
