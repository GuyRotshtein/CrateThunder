import { formatNumber, plural } from '../format.js'

// Each id is also the name of the folder that holds the category's crates.
export const categories = [
  {
    id: 'ge',
    name: 'GE crates',
    // Shown on the crate's tile.
    label: 'GE',
    formatPrice: (price) => `${formatNumber(price)} GE`,
    openLabel: (price, amount) =>
      `Purchase and consume x${amount} (${formatNumber(price * amount)} GE)`,
    spentLabel: 'Golden Eagles spent',
  },
  {
    id: 'sl',
    name: 'SL crates',
    label: 'SL',
    // How many crates can be opened at once, unless the crate file sets its own maxOpen.
    defaultMaxOpen: 10,
    formatPrice: (price) => `${formatNumber(price)} SL`,
    openLabel: (price, amount) =>
      `Purchase and consume x${amount} (${formatNumber(price * amount)} SL)`,
    spentLabel: 'Silver Lions spent',
  },
  {
    id: 'regular',
    name: 'Update crates',
    label: 'Update',
    defaultPrice: 1,
    formatPrice: (price) => plural(price, 'key'),
    // Crates opened with a key are earned in battles, so only the key is spent.
    question: 'Are you sure you want to open',
    openLabel: (price, amount) => `Open with ${plural(price * amount, 'key')}`,
    spentLabel: 'Keys used',
  },
]
