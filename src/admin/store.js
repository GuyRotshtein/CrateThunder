// What the admin page knows, kept outside of it. Saving changes the files that the page is
// made from, so Vite reloads parts of it, and this file must not be one of them: only
// import files here that don't use the crates or vehicles.
import { useSyncExternalStore } from 'react'
import { loadCrates, saveChanges } from './api.js'
import { countChanges, emptyDraft } from './draft.js'

let state = {
  data: null,
  draft: emptyDraft,
  // Counts up to start the form fields over after a save or Discard.
  round: 0,
  // 'setup' or 'sign-in' if that has to happen first.
  access: '',
  problem: '',
  saved: false,
  busy: false,
}
const listeners = new Set()

function update(changes) {
  state = { ...state, ...changes }
  for (const listener of listeners) listener()
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useAdmin = () => useSyncExternalStore(subscribe, () => state)

const show = (data, saved) =>
  update({ data, draft: emptyDraft, round: state.round + 1, access: '', problem: '', saved })

function explain(error) {
  if (error.needsSetup) update({ access: 'setup' })
  else if (error.needsSignIn) update({ access: 'sign-in' })
  else update({ problem: error.message })
}

export const changeDraft = (draft) => update({ draft, saved: false })

export async function discard() {
  try {
    show(await loadCrates(), false)
  } catch (error) {
    explain(error)
  }
}

// Files may have changed since the last visit, but unsaved changes belong to the old ones.
export function open() {
  if (!state.busy && !state.saved && countChanges(state.draft) === 0) discard()
}

// The "Saved" message goes away on the next page.
window.addEventListener('hashchange', () => update({ saved: false }))

// After signing in again, unsaved changes are still there.
export function signedIn() {
  if (countChanges(state.draft) > 0) update({ access: '' })
  else discard()
}

export async function save() {
  const { version } = state.data
  const { edits, shares, deletes, adds } = state.draft
  update({ busy: true, problem: '' })
  try {
    const plainAdds = adds.map(({ list, values }) => ({ list, values }))
    show(await saveChanges({ version, edits, shares, deletes, adds: plainAdds }), true)
  } catch (error) {
    explain(error)
  }
  update({ busy: false })
}
