// Changes single items and fields in the text of a file, and leaves the rest of it as is.

export function quote(value) {
  if (Array.isArray(value)) return `[${value.map(quote).join(', ')}]`
  if (typeof value === 'number') return String(value)
  if (value.includes("'") && !/["\\\n\r]/.test(value)) return `"${value}"`
  const escaped = value
    .replaceAll('\\', '\\\\')
    .replaceAll("'", "\\'")
    .replaceAll('\n', '\\n')
    .replaceAll('\r', '\\r')
  return `'${escaped}'`
}

// The order of the fields in a new item. A new field goes to its place in this order.
const ORDER = [
  'chance', 'guaranteedEvery', 'oneOf', 'type', 'kind', 'id', 'vehicle', 'crates', 'name',
  'year', 'date', 'layout', 'image', 'keyImage', 'price', 'maxOpen', 'odds', 'source',
  'amount', 'currency', 'percent', 'matches', 'sizes', 'rank', 'from', 'thumb', 'picture',
  'rarity', 'tags', 'description', 'prizes', 'milestones',
]
const orderOf = (field) => ORDER.indexOf(field)

export const objectText = (values) =>
  `{ ${Object.entries(values)
    .toSorted(([a], [b]) => orderOf(a) - orderOf(b))
    .map(([field, value]) => `${field}: ${quote(value)}`)
    .join(', ')} }`

const lineStart = (text, position) => text.lastIndexOf('\n', position - 1) + 1
const lineEnd = (text, position) => {
  const end = text.indexOf('\n', position)
  return end === -1 ? text.length : end
}

// Whether an item has the lines it's on to itself.
function describeLines(text, { start, end }) {
  const from = lineStart(text, start)
  const to = lineEnd(text, end)
  const rest = text.slice(end, to)
  return {
    indent: text.slice(from, start),
    from,
    to,
    comma: /^\s*,/.test(text.slice(end)),
    alone: /^\s*$/.test(text.slice(from, start)) && /^[ \t]*,?[ \t]*(\/\/.*)?\r?$/.test(rest),
  }
}

// The changes that take `removed` nodes out of a list or object, and put `added` texts in.
// `nodes` are its items, `open` is where its opening bracket ends, and `after` of an added
// text is the node it goes behind, or null for the start.
export function editSequence(text, open, nodes, removed, added) {
  const newLine = text.includes('\r\n') ? '\r\n' : '\n'
  const changes = []
  const lines = new Map(nodes.map((node) => [node, describeLines(text, node)]))

  for (const [after, texts] of Map.groupBy(added, ({ after }) => after)) {
    const parts = texts.map(({ text }) => text)
    const insert = (at, what) => changes.push({ start: at, end: at, text: what })
    const node = after ?? nodes[0]
    if (!node) {
      insert(open, parts.join(', '))
      continue
    }
    const { alone, comma, indent, from, to } = lines.get(node)
    if (after && alone && comma) {
      const end = text[to - 1] === '\r' ? to - 1 : to
      insert(end, parts.map((part) => `${newLine}${indent}${part},`).join(''))
    } else if (after) {
      insert(node.end, parts.map((part) => (alone ? `,${newLine}${indent}${part}` : `, ${part}`)).join(''))
    } else if (alone) {
      insert(from, parts.map((part) => `${indent}${part},${newLine}`).join(''))
    } else {
      insert(node.start, parts.join(', ') + (removed.size < nodes.length ? ', ' : ''))
    }
  }

  const sameLine = (a, b) => a && b && !text.slice(a.end, b.start).includes('\n')
  for (let i = 0; i < nodes.length; i++) {
    if (!removed.has(nodes[i])) continue
    const { alone, from, to } = lines.get(nodes[i])
    if (alone) {
      changes.push({ start: from, end: Math.min(to + 1, text.length), text: '' })
      continue
    }
    // Several removed items next to each other on one line go together.
    let last = i
    while (removed.has(nodes[last + 1]) && sameLine(nodes[last], nodes[last + 1])) last++
    const [before, next] = [nodes[i - 1], nodes[last + 1]]
    if (sameLine(nodes[last], next)) {
      changes.push({ start: nodes[i].start, end: next.start, text: '' })
    } else if (sameLine(before, nodes[i])) {
      changes.push({ start: before.end, end: nodes[last].end, text: '' })
    } else {
      const comma = text.slice(nodes[last].end).match(/^\s*,/)?.[0].length ?? 0
      changes.push({ start: nodes[i].start, end: nodes[last].end + comma, text: '' })
    }
    i = last
  }
  return changes
}

// The changes that set fields of an object. A field set to null is removed.
export function editObject(text, node, values) {
  const properties = node.properties
  const find = (field) => properties.find(({ key }) => key && (key.name ?? key.value) === field)
  const changes = []
  const removed = new Set()
  const missing = []
  for (const [field, value] of Object.entries(values)) {
    const property = find(field)
    if (property && value === null) removed.add(property)
    else if (property) {
      const key = text.slice(property.key.start, property.key.end)
      changes.push({ start: property.start, end: property.end, text: `${key}: ${quote(value)}` })
    } else if (value !== null) missing.push([field, value])
  }
  const added = missing
    .toSorted(([a], [b]) => orderOf(a) - orderOf(b))
    .map(([field, value]) => ({
      text: `${field}: ${quote(value)}`,
      after:
        properties.findLast(
          (property) =>
            !removed.has(property) &&
            property.key &&
            orderOf(property.key.name ?? property.key.value) < orderOf(field),
        ) ?? null,
    }))
  return [...changes, ...editSequence(text, node.start + 1, properties, removed, added)]
}

export function applyChanges(text, changes) {
  let result = ''
  let position = 0
  for (const change of changes.toSorted((a, b) => a.start - b.start || a.end - b.end)) {
    if (change.start < position) throw new Error('Two of the changes are in the same place.')
    result += text.slice(position, change.start) + change.text
    position = change.end
  }
  return result + text.slice(position)
}
