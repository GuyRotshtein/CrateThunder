import { useEffect, useRef, useState } from 'react'

export default function SortMenu({ sorts, sortId, onChange }) {
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  const button = useRef(null)

  useEffect(() => {
    if (!open) return
    const closeOutside = (event) => {
      if (!menu.current.contains(event.target)) setOpen(false)
    }
    // A click or Tab press outside the menu closes it.
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  function close() {
    setOpen(false)
    button.current.focus()
  }

  return (
    <div
      ref={menu}
      className="sort"
      onKeyDown={(event) => event.key === 'Escape' && open && close()}
    >
      <button ref={button} aria-expanded={open} onClick={() => setOpen(!open)}>
        Sort
        <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true">
          <path d="m1 1 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      {open && (
        <ul>
          {sorts.map(({ id, label }) => (
            <li key={id}>
              <button
                aria-pressed={id === sortId}
                onClick={() => {
                  onChange(id)
                  close()
                }}
              >
                <span aria-hidden="true">{id === sortId && '✓'}</span>
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
