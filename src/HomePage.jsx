import { brokenCrates, categories, crates } from './crates/index.js'
import { searchCrates } from './searchCrates.js'
import { siteDescription, siteLogo, siteName } from './site.js'
import { sortCrates } from './sortCrates.js'
import { crateHref } from './useHash.js'

const ALL = 'all'

const sorts = [
  { id: 'name-up', label: 'Alphabetical: A-Z', by: 'name', descending: false },
  { id: 'name-down', label: 'Alphabetical: Z-A', by: 'name', descending: true },
  { id: 'price-down', label: 'Price: highest to lowest', by: 'price', descending: true },
  { id: 'price-up', label: 'Price: lowest to highest', by: 'price', descending: false },
  { id: 'date-down', label: 'Date: newest to oldest', by: 'date', descending: true },
  { id: 'date-up', label: 'Date: oldest to newest', by: 'date', descending: false },
]

export const defaultView = {
  search: '',
  type: ALL,
  sortId: 'date-down',
}

export default function HomePage({ view, onViewChange }) {
  const { search, type, sortId } = view
  const change = (changes) => onViewChange({ ...view, ...changes })

  const ofType = crates.filter(({ category }) => type === ALL || category.id === type)
  const sort = sorts.find(({ id }) => id === sortId)
  const found = sortCrates(searchCrates(ofType, search), sort)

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
          <select
            aria-label="Sort by"
            value={sortId}
            onChange={(event) => change({ sortId: event.target.value })}
          >
            {sorts.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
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
