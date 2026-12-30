import { useEffect, useRef, useState } from 'react'

const PROCESSING_MS = 700

// Asks before a purchase. Escape and "No" both cancel it.
export default function PurchaseDialog({ crate, amount, onConfirm, onCancel }) {
  const dialog = useRef(null)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  useEffect(() => {
    if (!processing) return
    const timer = setTimeout(() => dialog.current.close(), PROCESSING_MS)
    return () => clearTimeout(timer)
  }, [processing])

  return (
    <dialog
      ref={dialog}
      className="purchase"
      aria-label="Confirm purchase"
      onClose={processing ? onConfirm : onCancel}
    >
      {processing ? (
        <>
          <p role="status">Processing operation…</p>
          <div className="spinner" />
        </>
      ) : (
        <>
          <p>
            {crate.category.question ?? 'Are you sure you want to purchase'}{' '}
            <strong>{crate.name}</strong> x
            <strong className="count">{amount}</strong>
            <br />
            {crate.category.question ? 'with' : 'for'} <strong>{crate.category.formatPrice(crate.price * amount)}</strong>?
          </p>
          <div className="answers">
            <button onClick={() => setProcessing(true)}>Yes</button>
            <button onClick={() => dialog.current.close()}>No</button>
          </div>
        </>
      )}
    </dialog>
  )
}
