import CrateOpener from './CrateOpener.jsx'
import { holidayCrate } from './crates/holidayCrate.js'

export default function App() {
  return (
    <div className="page">
      <header>
        <h1>Crate Thunder</h1>
        <p>A War Thunder crate opening simulator.</p>
      </header>
      <main>
        <CrateOpener crate={holidayCrate} />
      </main>
      <footer>
        Unofficial fan project, not affiliated with Gaijin Entertainment. No
        real purchases or prizes.
      </footer>
    </div>
  )
}
