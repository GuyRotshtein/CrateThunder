import { useState } from 'react'
import CrateOpener from './CrateOpener.jsx'
import { brokenCrates, categories, crates } from './crates/index.js'
import { newInventory } from './openCrate.js'

export default function App() {
  const [categoryId, setCategoryId] = useState(categories[0].id)
  // Both keep one entry per category or crate, so switching around loses nothing.
  const [selected, setSelected] = useState({})
  const [inventories, setInventories] = useState({})

  const category = categories.find(({ id }) => id === categoryId)
  const choices = crates.filter((crate) => crate.category === category)
  const crate = choices.find(({ id }) => id === selected[categoryId]) ?? choices[0]

  return (
    <div className="page">
      <header>
        <h1>Crate Thunder</h1>
        <p>A War Thunder crate opening simulator.</p>
      </header>
      <main>
        {brokenCrates.map(({ file, problem }) => (
          <p key={file} className="problem" role="alert">
            <strong>{file}</strong> was skipped. {problem}
          </p>
        ))}

        <nav aria-label="Crates">
          <div className="categories">
            {categories.map(({ id, name }) => (
              <button
                key={id}
                aria-pressed={id === categoryId}
                onClick={() => setCategoryId(id)}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="choices">
            {choices.map((choice) => (
              <button
                key={choice.id}
                aria-pressed={choice === crate}
                onClick={() => setSelected({ ...selected, [categoryId]: choice.id })}
              >
                <img src={choice.image} alt="" width="48" height="40" />
                {choice.name} {choice.year}
              </button>
            ))}
          </div>
        </nav>

        {crate ? (
          <CrateOpener
            key={crate.id}
            crate={crate}
            inventory={inventories[crate.id] ?? newInventory}
            onInventoryChange={(inventory) =>
              setInventories({ ...inventories, [crate.id]: inventory })
            }
          />
        ) : (
          <p>No {category.name} yet.</p>
        )}
      </main>
      <footer>
        Unofficial fan project, not affiliated with Gaijin Entertainment. No
        real purchases or prizes.
      </footer>
    </div>
  )
}
