import { useState } from 'react'

// Shows the first of the pictures that loads.
export default function Picture({ sources, ...props }) {
  const [failed, setFailed] = useState(0)
  const last = sources.length - 1
  return (
    <img
      {...props}
      src={sources[failed]}
      alt=""
      onError={() => failed < last && setFailed(failed + 1)}
    />
  )
}
