import { useSyncExternalStore } from 'react'

export const homeHref = '#/'

// Such as #/ge/holiday_ge_2026, so each crate has its own link and Back works.
export const crateHref = (crate) => `#/${encodeURI(crate.id)}`

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash)
