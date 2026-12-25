const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

export const formatNumber = (value) => value.toLocaleString('en-US')

export const plural = (count, word) =>
  `${formatNumber(count)} ${word}${count === 1 ? '' : 's'}`

export const rankName = (rank) => `Rank ${ROMAN[rank] ?? rank}`

export const formatPercent = (value) =>
  `${value.toLocaleString('en-US', { maximumSignificantDigits: 3 })}%`
