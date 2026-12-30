import { skinTrophyVehicles } from '../pools/skin_trophy_vehicles.js'
import { spectre35Skins } from '../pools/spectre_35_skins.js'
import { split } from '../split.js'

const PICTURES =
  'https://staticfiles.warthunder.com/upload/image/0_2026/12_December/Trophy'

const decal = {
  type: 'item',
  kind: 'Decal',
  name: 'Spectre 35',
  rarity: 'Uncommon',
  picture: `${PICTURES}/spectre_35_decal_186e795ca42330466b9bb3d6b4c09f19.png`,
}

export default {
  name: 'Spectre 35 Trophy',
  year: 2026,
  date: '2026-12-23',
  layout: 'trophy',
  image: `${PICTURES}/items_box_2_63_512_4917ba5d19173355dc3152288b49ff31.png`,
  keyImage: `${PICTURES}/box_key_2_63_512_346055e6a993460e3bdefd6d69065c6f.png`,
  // Gaijin published no chances, only that a vehicle is rarer than a skin. The 1% is a guess.
  odds: 'estimated',
  source:
    'https://warthunder.com/en/news/10404-market-40-new-user-created-camouflages-in-the-spectre-35-trophy-en',

  prizes: [
    {
      oneOf: [...split(99, [...spectre35Skins, decal]), ...split(1, skinTrophyVehicles)],
    },
  ],
}
