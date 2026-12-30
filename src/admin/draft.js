// The changes on the admin page that aren't saved yet. See saveCrates in admin/crateData.js.
export const emptyDraft = { edits: {}, shares: {}, deletes: [], adds: [] }

export const countChanges = ({ edits, shares, deletes, adds }) =>
  Object.keys(edits).filter((ref) => !deletes.includes(ref)).length +
  Object.keys(shares).length +
  deletes.length +
  adds.length

const isSame = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

// Sets a field. Typing the old value again takes the change back.
export function editField(draft, ref, original, field, value) {
  const { [ref]: before = {}, ...edits } = draft.edits
  const { [field]: _, ...fields } = before
  if (!isSame(original[field], value)) fields[field] = value
  if (Object.keys(fields).length > 0) edits[ref] = fields
  return { ...draft, edits }
}

export function editShare(draft, ref, original, value) {
  const { [ref]: _, ...shares } = draft.shares
  if (value !== original) shares[ref] = value
  return { ...draft, shares }
}

export const toggleDelete = (draft, ref) => ({
  ...draft,
  deletes: draft.deletes.includes(ref)
    ? draft.deletes.filter((other) => other !== ref)
    : [...draft.deletes, ref],
})

let lastId = 0
export const addItem = (draft, list, values) => ({
  ...draft,
  adds: [...draft.adds, { id: ++lastId, list, values }],
})
export const editAdded = (draft, id, change) => ({
  ...draft,
  adds: draft.adds.map((added) => (added.id === id ? { ...added, ...change } : added)),
})
export const removeAdded = (draft, id) => ({
  ...draft,
  adds: draft.adds.filter((added) => added.id !== id),
})
