import { useSyncExternalStore } from 'react'

export const homeHref = '#/'

// Such as #/ge/holiday_ge_2026, so each crate has its own link and Back works.
export const crateHref = (crate) => `#/${encodeURI(crate.id)}`

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash)

// Each page in the browser's history remembers how many pages of this site came before
// it, so Back never leaves the site. A page opened from a link has none.
let pagesBefore = window.history.state?.pagesBefore ?? 0

window.addEventListener('hashchange', () => {
  // Only a page that was just opened has no number yet.
  pagesBefore = window.history.state?.pagesBefore ?? pagesBefore + 1
  window.history.replaceState({ pagesBefore }, '')
})
window.history.replaceState({ pagesBefore }, '')

export function goBack() {
  if (pagesBefore > 0) window.history.back()
  else window.location.hash = homeHref
}
