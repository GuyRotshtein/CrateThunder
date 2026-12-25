const files = import.meta.glob('./*.svg', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
})

// The flag of 'Great Britain' is great_britain.svg.
export const flagFor = (nation) =>
  nation && files[`./${nation.toLowerCase().replaceAll(' ', '_')}.svg`]
