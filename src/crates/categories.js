import { formatNumber, plural } from '../format.js'

// Each id is also the name of the folder that holds the category's crates.
export const categories = [
  {
    id: 'ge',
    name: 'GE crates',
    formatPrice: (price) => `${formatNumber(price)} GE`,
    openLabel: (price) => `Open for ${formatNumber(price)} GE`,
    spentLabel: 'Golden Eagles spent',
  },
  {
    id: 'sl',
    name: 'SL crates',
    formatPrice: (price) => `${formatNumber(price)} SL`,
    openLabel: (price) => `Open for ${formatNumber(price)} SL`,
    spentLabel: 'Silver Lions spent',
  },
  {
    id: 'regular',
    name: 'Regular crates',
    defaultPrice: 1,
    formatPrice: (price) => plural(price, 'key'),
    openLabel: (price) => `Open with ${plural(price, 'key')}`,
    spentLabel: 'Keys used',
  },
]
