import { orderName, wagerName } from './describeItem.js'
import { formatNumber, plural, rankName } from './format.js'
import { orders } from './orders.js'
import { wagers } from './wagers.js'

function describeVehicle({ status, rank, retired, description }) {
  const type = [status && `${status} vehicle`, rank && rankName(rank)]
  return [
    type.some(Boolean) && `${type.filter(Boolean).join(', ')}.`,
    retired && 'No longer sold in the game.',
    description,
  ]
    .filter(Boolean)
    .join(' ')
}

// The lines of an order, in the same order as in the game.
function describeOrder({ text, details = [], award, activation }) {
  return [
    { text },
    ...details.map(([label, value]) => ({ text: `${label}:`, value })),
    ...(award
      ? [
          { text: 'Award:', gap: true },
          { text: `Arcade Battles: ${formatNumber(award.arcade)} SL` },
          { text: `Realistic Battles: ${formatNumber(award.realistic)} SL` },
        ]
      : []),
    ...(activation ? [{ text: 'Can be activated in:', value: activation, gap: true }] : []),
    { text: 'Affects players of both teams.', dim: true },
    {
      text: 'The item will be returned if the battle ends before the order expiration.',
      dim: true,
    },
    { text: 'Unavailable in: Simulator Battles, Events', dim: true },
  ]
}

function describe(item) {
  switch (item.type) {
    case 'premium':
      return [
        { text: 'You earn more Silver Lions and Research Points in battles while it is active.' },
      ]
    case 'booster':
      return [
        {
          text: `Upon activation gives +${item.percent}% ${item.currency} for all battle actions and mission reward.`,
        },
        {
          text: 'Missions:',
          value: `${item.matches} (no more than 1d)`,
          gap: true,
        },
        {
          text: '(every 30 minutes spent in a single battle will count as an additional battle)',
          dim: true,
        },
      ]
    case 'backup':
      return [
        {
          text: 'Upon activation adds a backup to any chosen vehicle which fits usage conditions.',
        },
        { text: 'Rank:', value: 'I-IX' },
        {
          text: 'A universal backup can be activated from the modification window of the selected vehicle.',
          dim: true,
        },
      ]
    case 'talisman':
      return [
        { text: `Gives one ${rankName(item.rank)} vehicle a permanent Research Points bonus.` },
      ]
    case 'order':
      return orders[item.name] ? describeOrder(orders[item.name]) : []
    case 'refund':
      return [
        {
          text: `You already own every ${rankName(item.rank)} vehicle in this crate, so you get its price back.`,
        },
      ]
    case 'milestone':
      return [{ text: `A reward for opening ${item.crates} of this crate.` }]
    default:
      return []
  }
}

function linesOf(item) {
  if (item.type === 'vehicle') {
    const text = describeVehicle(item)
    return text ? [{ text }] : []
  }
  return item.description ? [{ text: item.description }] : describe(item)
}

function titleOf(item, crate) {
  switch (item.type) {
    case 'silver':
      return `${item.amount} Silver Lions`
    case 'gold':
      return `${item.amount} Golden Eagles`
    case 'premium':
      return `Premium account: ${plural(item.amount, 'day')}`
    case 'booster':
      return `Booster +${item.percent}% ${item.currency}`
    case 'backup':
      return item.amount > 1 ? `Universal backup x${item.amount}` : 'Universal backup'
    case 'talisman':
      return `${rankName(item.rank)} vehicle talisman`
    case 'refund':
      return `${crate.category.formatPrice(item.amount)} refund`
    case 'wager':
      return wagerName(item)
    case 'order':
      return orderName(item)
    case 'vehicle':
      return item.nation ? `${item.name} (${item.nation})` : item.name
    case 'skin':
      return [item.vehicle?.name, item.name ? `“${item.name}”` : 'Name missing']
        .filter(Boolean)
        .join(' — ')
    default:
      return item.name
  }
}

// What the info card of an item says. `lines` can have a `value` in bold, be `dim`, or
// have a `gap` above them. A reward with its own `description` in the crate
// file or in vehicles.json shows that.
export function describeCard(item, crate) {
  return {
    title: titleOf(item, crate),
    kind: { item: item.kind, skin: 'Camouflage' }[item.type],
    lines: linesOf(item),
    // Shown in the bottom corner with a small icon.
    amount: ['silver', 'gold'].includes(item.type) ? formatNumber(item.amount) : undefined,
    tags: [item.rarity, ...(item.tags ?? [])].filter(Boolean),
    wager: item.type === 'wager' ? wagers[item.name] : undefined,
  }
}
