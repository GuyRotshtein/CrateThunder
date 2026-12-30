import { skinTrophyVehicles } from '../pools/skin_trophy_vehicles.js'
import { aircraftSkins, groundSkins } from '../pools/wtcs_trophy_7_skins.js'
import { split } from '../split.js'

const PICTURES =
  'https://staticfiles.warthunder.com/upload/image/0_2026/12_December/E_Sport_Trophy'

export default {
  name: 'WTCS Trophy VII',
  year: 2026,
  date: '2026-12-03',
  layout: 'trophy',
  image: `${PICTURES}/esport_box_7_512_68af3bc0de54fdb99ab429387a6f94bd.png`,
  keyImage: `${PICTURES}/box_key_wtcs_7_512_f28744a2acb41b1c925cc24a092e1666.png`,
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
