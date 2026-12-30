import { Suspense, useEffect, useState } from 'react'
import { AdminPage } from './admin/index.js'
import CrateOpener from './CrateOpener.jsx'
import { crates } from './crates/index.js'
import HomePage, { defaultView } from './HomePage.jsx'
import { newInventory } from './openCrate.js'
import TrophyOpener from './TrophyOpener.jsx'
import { siteLogo, siteName } from './site.js'
import { crateHref, goBack, homeHref, useHash } from './useHash.js'

export default function App() {
  const hash = useHash()
  // One entry per crate, so going back to choose another crate loses nothing.
  const [inventories, setInventories] = useState({})
  // Kept here so the homepage looks the same after going back to it.
  const [view, setView] = useState(defaultView)
  // Kept here so it stays on when going to another crate.
  const [showOdds, setShowOdds] = useState(false)
  const [sound, setSound] = useState(true)
  const crate = crates.find((candidate) => crateHref(candidate) === hash)
  const Opener = crate?.layout === 'trophy' ? TrophyOpener : CrateOpener
  const isAdmin = AdminPage && /^#\/admin(\/|$)/.test(hash)
  const title = isAdmin
    ? `Edit crates - ${siteName}`
    : crate
      ? `${[crate.name, crate.year].filter(Boolean).join(' ')} - ${siteName}`
      : siteName

  useEffect(() => {
    document.title = title
    window.scrollTo(0, 0)
  }, [title])

  return (
    <div className="page">
      {isAdmin ? (
        <Suspense>
          <AdminPage />
        </Suspense>
      ) : crate ? (
        <>
          <header className="top-bar">
            <a className="site-name" href={homeHref}>
              <img src={siteLogo} alt="" width="48" height="48" />
              {siteName}
            </a>
            <a className="home-link" href={homeHref}>
              Home
            </a>
            {AdminPage && (
              <a className="home-link" href={`#/admin/${crate.id}`}>
                Edit
              </a>
            )}
            <div className="options">
              {crate.layout === 'trophy' && (
                <label>
                  <input
                    type="checkbox"
                    checked={sound}
                    onChange={(event) => setSound(event.target.checked)}
                  />
                  Sound
                </label>
              )}
              <label>
                <input
                  type="checkbox"
                  checked={showOdds}
                  onChange={(event) => setShowOdds(event.target.checked)}
                />
                Show odds
              </label>
            </div>
          </header>
          <button className="back" onClick={goBack}>
            &lt; Back
          </button>
          <main>
            <Opener
              key={crate.id}
              crate={crate}
              showOdds={showOdds}
              sound={sound}
              inventory={inventories[crate.id] ?? newInventory}
              onInventoryChange={(inventory) =>
                setInventories({ ...inventories, [crate.id]: inventory })
              }
            />
          </main>
        </>
      ) : (
        <HomePage view={view} onViewChange={setView} />
      )}
      <footer>
        Unofficial fan project, not affiliated with Gaijin Entertainment. No
        real purchases or prizes. Vehicle and skin pictures and data are from the{' '}
        <a href="https://wiki.warthunder.com">War Thunder Wiki</a> and{' '}
        <a href="https://warthunder.com/en/news">news</a>, skins by their authors on{' '}
        <a href="https://live.warthunder.com">WT Live</a>, © Gaijin Games Kft.
      </footer>
    </div>
  )
}
