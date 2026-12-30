import { useEffect, useState } from 'react'
import { homeHref, useHash } from '../useHash.js'
import { siteLogo, siteName } from '../site.js'
import { signIn } from './api.js'
import CrateEditor from './CrateEditor.jsx'
import { countChanges } from './draft.js'
import { changeDraft, discard, open, save, signedIn, useAdmin } from './store.js'
import SuggestionLists from './SuggestionLists.jsx'
import './admin.css'

function SignIn({ needsSetup, onDone }) {
  const [password, setPassword] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)

  if (needsSetup) {
    return (
      <div className="admin-sign-in">
        <h1>Choose a password first</h1>
        <p>
          Create a file named <code>.env.local</code> in the project’s main folder, next to{' '}
          <code>package.json</code>, with this line:
        </p>
        <pre>ADMIN_PASSWORD=your password here</pre>
        <p>Git ignores this file, so the password stays on your computer.</p>
        <button className="admin-main" onClick={onDone}>
          I made the file
        </button>
      </div>
    )
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    try {
      await signIn(password)
      onDone()
    } catch (error) {
      if (error.needsSetup) onDone()
      setProblem(error.message)
      setBusy(false)
    }
  }

  return (
    <form className="admin-sign-in" onSubmit={submit}>
      <h1>Edit crates</h1>
      <label className="admin-field">
        <span>Password</span>
        <input
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}
      <button className="admin-main" disabled={busy || !password}>
        Sign in
      </button>
    </form>
  )
}

export default function AdminPage() {
  const hash = useHash()
  const { data, draft, round, access, problem, saved, busy } = useAdmin()
  const count = countChanges(draft)

  useEffect(open, [])

  useEffect(() => {
    if (count === 0) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [count])

  const crate = data?.crates.find(({ id }) => hash === `#/admin/${id}`) ?? data?.crates[0]

  return (
    <>
      <header className="top-bar">
        <a className="site-name" href={homeHref}>
          <img src={siteLogo} alt="" width="48" height="48" />
          {siteName}
        </a>
        <a className="home-link" href={homeHref}>
          Home
        </a>
        {crate && !access && (
          <a className="home-link" href={`#/${crate.id}`}>
            Open this crate
          </a>
        )}
      </header>
      <main className="admin">
        {access ? (
          <SignIn key={access} needsSetup={access === 'setup'} onDone={signedIn} />
        ) : (
          crate && (
            <>
              <h1>Edit crates</h1>
              <label className="admin-field">
                <span>Crate</span>
                <select
                  value={crate.id}
                  onChange={(event) => (window.location.hash = `#/admin/${event.target.value}`)}
                >
                  {data.crates.map(({ id, values, file }) => (
                    <option key={id} value={id}>
                      {values ? [values.name, values.year].filter(Boolean).join(' ') : file}
                    </option>
                  ))}
                </select>
              </label>
              <SuggestionLists crates={data.crates} />
              <CrateEditor key={`${crate.id} ${round}`} crate={crate} draft={draft} onChange={changeDraft} />
            </>
          )
        )}
        {!access && (
          <div className="admin-bar">
            {problem && (
              <p className="problem" role="alert">
                {problem}
              </p>
            )}
            <p role="status">
              {count > 0
                ? `${count} unsaved ${count === 1 ? 'change' : 'changes'}`
                : saved
                  ? 'Saved to your files.'
                  : 'No unsaved changes.'}
            </p>
            <button disabled={busy || (count === 0 && !problem)} onClick={discard}>
              Discard
            </button>
            <button className="admin-main" disabled={busy || count === 0} onClick={save}>
              {busy ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </main>
    </>
  )
}
