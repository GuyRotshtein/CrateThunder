// Reads the crate files for the admin page, and saves its changes into them.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  crateFields,
  fieldsFor,
  milestoneFields,
  prizeFields,
  rewardTypes,
} from '../src/admin/fields.js'
import { vehiclesText } from '../scripts/wiki.js'
import { applyChanges, editObject, editSequence, objectText, quote } from './editText.js'
import { createEvaluator } from './evaluate.js'

const CRATES = 'src/crates'
const VEHICLES = 'src/vehicles/vehicles.json'

// A problem that the person can fix, to show on the page.
export class AdminError extends Error {}

function readSources(root) {
  const sources = {}
  for (const entry of readdirSync(join(root, CRATES), { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.js')) continue
    const path = join(entry.parentPath, entry.name)
    const file = path.slice(join(root, '/').length).replaceAll('\\', '/')
    sources[file] = readFileSync(path, 'utf8')
  }
  return sources
}

const readVehicles = (root) => JSON.parse(readFileSync(join(root, VEHICLES), 'utf8'))

// Changes whenever a file does, so a save never overwrites edits made in the meantime.
const versionOf = (sources) =>
  createHash('sha256').update(JSON.stringify(Object.entries(sources).sort())).digest('hex')

// Only what the page needs: text, numbers and lists of text.
const plain = (object) =>
  Object.fromEntries(
    Object.entries(object).filter(
      ([, value]) =>
        ['string', 'number', 'boolean'].includes(typeof value) ||
        (Array.isArray(value) && value.every((part) => typeof part === 'string')),
    ),
  )

// Describes every crate for the page, and keeps the place in the code of each thing that
// can be changed, by the `ref` the page knows it by.
function inspect(sources, vehicles, prepareCrate) {
  const code = createEvaluator(sources)
  const places = new Map()
  const crates = []

  const remember = (file, node, place) => {
    const ref = `${file}@${node.start}-${node.end}`
    places.set(ref, { ...places.get(ref), file, node, ...place })
    return ref
  }

  function readEntries(items, lists, { direct } = {}) {
    return code.originsOf(items).map((origin, index) => {
      const item = items[index]
      const values = typeof item === 'string' ? { type: 'vehicle', id: item } : item
      if (!origin) return { values: plain(values) }
      const { file, list, element, definition, text, share } = origin
      const hasChance = Boolean(direct && !share)
      // The only field of an item that is written as just a text, such as 'us_t30'.
      const textField =
        text === undefined
          ? undefined
          : typeof item === 'string'
            ? 'id'
            : Object.keys(item).find((key) => key !== 'type' && item[key] === text)

      const listRef = remember(file, list, { kind: 'list' })
      if (!lists[listRef]) {
        lists[listRef] = {
          file,
          name: code.nameOf(file, list),
          hasChance,
          textField,
          // What every item of a list of texts has in common.
          base: textField ? { ...plain(values), [textField]: undefined } : undefined,
        }
        places.get(listRef).textField = textField
        places.get(listRef).base = lists[listRef].base
      }
      const type = values.type ?? 'vehicle'
      const allFields = fieldsFor({ ...values, type }, hasChance)
      const fields = textField ? allFields.filter(({ id }) => id === textField) : allFields
      return {
        ref: remember(file, element, { kind: 'entry', list }),
        edit:
          definition && (text === undefined || textField)
            ? remember(definition.file, definition.node, { textField, fields })
            : undefined,
        list: listRef,
        share: share && remember(share.file, share.node, { kind: 'share' }),
        shareChance: share?.chance,
        fields: fields.map(({ id }) => id),
        picksFromList: Boolean(values.from),
        values: { ...plain(values), type },
      }
    })
  }

  const defineObject = (object, fields) => {
    const definition = code.definitionOf(object)
    return definition && remember(definition.file, definition.node, { fields })
  }

  for (const file of Object.keys(sources).sort()) {
    const [, category, name] = file.match(/^src\/crates\/(ge|sl|regular)\/([^/]+)$/) ?? []
    if (!category) continue
    const crate = { id: `${category}/${name.replace(/\.js$/, '')}`, category, file, lists: {} }
    crates.push(crate)
    try {
      const content = code.read(file, 'default')
      crate.values = plain(content)
      crate.edit = defineObject(content, crateFields)
      crate.prizes = (content.prizes ?? []).map((prize) => {
        const entries = readEntries(prize.oneOf ?? [], crate.lists, { direct: true })
        const picked = [...new Set((prize.oneOf ?? []).map(({ from }) => from).filter(Boolean))]
        return {
          edit: defineObject(prize, prizeFields),
          values: plain(prize),
          entries,
          // The lists of vehicles that rewards such as "a rank III vehicle" pick from.
          pickedFrom: picked.map((list) => readEntries(list, crate.lists)),
        }
      })
      crate.milestones = readEntries(content.milestones ?? [], crate.lists).map((entry) => {
        if (entry.edit) places.get(entry.edit).fields = milestoneFields
        return { ...entry, fields: milestoneFields.map(({ id }) => id) }
      })
      for (const { list } of crate.milestones) if (list) places.get(list).milestones = true
    } catch (error) {
      crate.unreadable = error.message
      continue
    }
    try {
      prepareCrate(category, name, code.read(file, 'default'), vehicles)
    } catch (error) {
      crate.problem = error.message
    }
  }

  // Some lists are used by more than one crate, so a change shows in all of them.
  for (const crate of crates) {
    for (const [ref, list] of Object.entries(crate.lists)) {
      list.alsoIn = crates
        .filter((other) => other !== crate && other.lists[ref])
        .map(({ values }) => [values.name, values.year].filter(Boolean).join(' '))
    }
  }
  return { crates, places }
}

export function readCrates(root, prepareCrate) {
  const sources = readSources(root)
  const { crates } = inspect(sources, readVehicles(root), prepareCrate)
  return { version: versionOf(sources), crates }
}

const vehicleId = (text) => text.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop()

function checkPicture(root, field, value) {
  if (/^https:\/\/\S+$/.test(value)) return
  const file = field === 'image' ? `/crates/${value}` : value
  if (!file.startsWith('/') || file.includes('..')) {
    throw new AdminError(`"${value}" isn't a picture address. It must start with https:// or /.`)
  }
  if (!existsSync(join(root, 'public', file))) {
    throw new AdminError(`There is no picture public${file}.`)
  }
}

// Checks the values from the page, and tidies them. An empty value becomes null.
function cleanValues(root, values, fields) {
  const clean = {}
  for (const [id, value] of Object.entries(values)) {
    const field = fields.find((field) => field.id === id)
    if (!field) throw new AdminError(`The field "${id}" can't be changed here.`)
    const isList = field.kind === 'list'
    const tidy = isList
      ? value?.map((part) => String(part).trim()).filter(Boolean)
      : typeof value === 'string'
        ? value.trim()
        : value
    if (tidy === null || tidy === undefined || tidy.length === 0) {
      if (field.required) throw new AdminError(`"${field.label}" can't be empty.`)
      clean[id] = null
      continue
    }
    const isRight = isList
      ? Array.isArray(tidy)
      : field.kind === 'number'
        ? Number.isFinite(tidy)
        : typeof tidy === 'string'
    if (!isRight) throw new AdminError(`"${field.label}" has a value that can't be used.`)
    if (field.options && !field.options.includes(tidy)) {
      throw new AdminError(`"${field.label}" must be one of: ${field.options.join(', ')}.`)
    }
    clean[id] = field.suggest === 'vehicles' ? vehicleId(tidy) : tidy
    if (['image', 'keyImage', 'picture', 'thumb'].includes(id)) checkPicture(root, id, tidy)
    if (id === 'source' && !/^https?:\/\//.test(tidy)) {
      throw new AdminError('The source must start with https://.')
    }
  }
  return clean
}

// Saves changes from the page:
// - `edits`: new values of fields, by `ref`
// - `shares`: new chances of groups that share one, by `ref`
// - `deletes`: the `ref` of each item to remove
// - `adds`: new items, as `{ list, values }`
// Nothing is written if a crate wouldn't work afterwards.
export async function saveCrates(root, request, { prepareCrate, readWiki }) {
  const { version, edits = {}, shares = {}, deletes = [], adds = [] } = request
  const sources = readSources(root)
  if (version !== versionOf(sources)) {
    throw new AdminError(
      'A crate file was changed outside this page in the meantime. Press "Discard" to load it, then make your changes again.',
    )
  }
  const vehicles = readVehicles(root)
  const before = inspect(sources, vehicles, prepareCrate)
  const placeOf = (ref, isRight) => {
    const place = before.places.get(ref)
    if (!place || !isRight(place)) throw new AdminError('This change has no place in the files.')
    return place
  }

  const changes = new Map()
  const change = (file, list) => changes.set(file, [...(changes.get(file) ?? []), ...list])
  const ids = new Set()
  const noteVehicles = ({ vehicle, id }) => [vehicle, id].forEach((it) => it && ids.add(it))

  const deleted = deletes.map((ref) => placeOf(ref, ({ kind }) => kind === 'entry'))
  const isDeleted = ({ file, node }) =>
    deleted.some((it) => it.file === file && it.node.start <= node.start && node.end <= it.node.end)

  for (const [ref, values] of Object.entries(edits)) {
    const place = placeOf(ref, ({ fields }) => fields)
    if (isDeleted(place)) continue
    const clean = cleanValues(root, values, place.fields)
    noteVehicles(clean)
    const { file, node, textField } = place
    if (!textField) change(file, editObject(sources[file], node, clean))
    else if (clean[textField]) {
      change(file, [{ start: node.start, end: node.end, text: quote(clean[textField]) }])
    }
  }

  for (const [ref, chance] of Object.entries(shares)) {
    const { file, node } = placeOf(ref, ({ kind }) => kind === 'share')
    if (!(chance > 0 && chance <= 100)) {
      throw new AdminError('The chance of a group must be above 0 and at most 100.')
    }
    change(file, [{ start: node.start, end: node.end, text: String(chance) }])
  }

  const lists = new Map()
  const editsOf = (file, list) => {
    if (!lists.has(list)) lists.set(list, { file, removed: new Set(), texts: [] })
    return lists.get(list)
  }
  for (const { file, node, list } of deleted) editsOf(file, list).removed.add(node)
  for (const { list: ref, values } of adds) {
    const { file, node, textField, base, milestones } = placeOf(ref, ({ kind }) => kind === 'list')
    const { type, ...rest } = { ...values, ...(base?.type && { type: base.type }) }
    if (!milestones && !Object.hasOwn(rewardTypes, type ?? '')) {
      throw new AdminError(`"${type}" isn't a type of reward.`)
    }
    const fields = milestones ? milestoneFields : fieldsFor({ type }, true)
    const asked = textField ? fields.filter(({ id }) => id === textField) : fields
    const all = Object.fromEntries(
      asked.map(({ id }) => [id, rest[id]]).filter(([id, value]) =>
        value !== undefined || asked.find((field) => field.id === id).required),
    )
    const clean = Object.fromEntries(
      Object.entries(cleanValues(root, all, asked)).filter(([, value]) => value !== null),
    )
    noteVehicles(clean)
    editsOf(file, node).texts.push(
      textField ? quote(clean[textField]) : objectText({ ...(!milestones && { type }), ...clean }),
    )
  }
  for (const [list, { file, removed, texts }] of lists) {
    const after = list.elements.findLast((element) => !removed.has(element)) ?? null
    const added = texts.map((text) => ({ text, after }))
    change(file, editSequence(sources[file], list.start + 1, list.elements, removed, added))
  }

  const missing = [...ids].filter((id) => !Object.hasOwn(vehicles, id))
  if (missing.length > 0) {
    let wiki
    try {
      wiki = await readWiki()
    } catch (error) {
      throw new AdminError(`The War Thunder Wiki couldn't be read. ${error.message}`)
    }
    for (const id of missing) {
      if (!wiki.has(id)) throw new AdminError(`The War Thunder Wiki has no vehicle "${id}".`)
      vehicles[id] = wiki.get(id)
    }
  }

  const updated = { ...sources }
  for (const [file, list] of changes) updated[file] = applyChanges(sources[file], list)

  const after = inspect(updated, vehicles, prepareCrate)
  for (const crate of after.crates) {
    const old = before.crates.find(({ id }) => id === crate.id)
    const problem = crate.unreadable ?? crate.problem
    // One that already had a problem can be fixed step by step.
    if (problem && !old.unreadable && !old.problem) {
      throw new AdminError(`${crate.values?.name ?? crate.file} wouldn't work: ${problem}`)
    }
  }
  // Reading the wiki takes a moment, in which a file may have been changed by hand.
  if (version !== versionOf(readSources(root))) {
    throw new AdminError('A crate file was changed while saving. Press "Discard" and try again.')
  }

  if (missing.length > 0) writeFileSync(join(root, VEHICLES), vehiclesText(vehicles))
  for (const file of changes.keys()) writeFileSync(join(root, file), updated[file])
  return { version: versionOf(updated), crates: after.crates }
}
