import { brokenCrates, categories, crates } from './crates/index.js'
import { searchCrates } from './searchCrates.js'
import { siteDescription, siteLogo, siteName } from './site.js'
import { sortCrates } from './sortCrates.js'
import { crateHref } from './useHash.js'

const ALL = 'all'

const sorts = [
  { by: 'date', label: 'Date', up: 'oldest first', down: 'newest first' },
  { by: 'price', label: 'Price', up: 'lowest first', down: 'highest first' },
]

export const defaultView = {
  search: '',
  type: ALL,
  sort: { by: 'date', descending: true },
}

export default function HomePage({ view, onViewChange }) {
  const { search, type, sort } = view
  const change = (changes) => onViewChange({ ...view, ...changes })

  const ofType = crates.filter(({ category }) => type === ALL || category.id === type)
  const found = sortCrates(searchCrates(ofType, search), sort)

  // The first click on a sort uses its usual direction and the next ones flip it.
  const sortBy = (by) =>
    change({
      sort: { by, descending: sort.by === by ? !sort.descending : by === 'date' },
    })

  return (
    <>
      <header className="intro">
        <img src={siteLogo} alt="" width="120" height="120" />
        <h1>{siteName}</h1>
        <p>{siteDescription}</p>
      </header>
      <main>
        {brokenCrates.map(({ file, problem }) => (
          <p key={file} className="problem" role="alert">
            <strong>{file}</strong> was skipped. {problem}
          </p>
        ))}

        <div className="controls">
          <input
            type="search"
            aria-label="Search crates"
            placeholder="Search crates"
            value={search}
            onChange={(event) => change({ search: event.target.value })}
          />
          <select
            aria-label="Crate type"
            value={type}
            onChange={(event) => change({ type: event.target.value })}
          >
            <option value={ALL}>All crates</option>
            {categories.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <div className="sorts" role="group" aria-label="Sort by">
            {sorts.map(({ by, label, up, down }) => {
              const active = sort.by === by
              const direction = sort.descending ? down : up
              return (
                <button
                  key={by}
                  aria-pressed={active}
                  aria-label={active ? `${label}, ${direction}` : label}
                  title={active ? `Sorted by ${direction}` : `Sort by ${by}`}
                  onClick={() => sortBy(by)}
                >
                  {label} {active && (sort.descending ? '↓' : '↑')}
                </button>
              )
            })}
          </div>
        </div>

        {categories.map((category) => (
          <CrateTiles
            key={category.id}
            category={category}
            crates={found.filter((crate) => crate.category === category)}
          />
        ))}
        <p role="status">
          {ofType.length === 0
            ? 'There are no crates of this type yet.'
            : found.length === 0 && 'No crates match your search.'}
        </p>
      </main>
    </>
  )
}

function CrateTiles({ category, crates }) {
  if (crates.length === 0) return null
  return (
    <section className="category">
      <h2>{category.name}</h2>
      <ul className="tiles">
        {crates.map((crate) => (
          <li key={crate.id}>
            <a className="tile" href={crateHref(crate)}>
              <img src={crate.image} alt="" width="120" height="100" />
              <strong>
                {crate.name} {crate.year}
              </strong>
              <span>{category.formatPrice(crate.price)}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
