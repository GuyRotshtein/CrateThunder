// The class that colors something by its rarity: 'Ultra Rare' gives 'rarity-ultra-rare'.
export const rarityClass = ({ rarity }) =>
  `rarity-${(rarity || 'Common').toLowerCase().replaceAll(' ', '-')}`
