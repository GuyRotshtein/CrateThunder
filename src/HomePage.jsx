import { useState } from 'react'
import { brokenCrates, categories, crates } from './crates/index.js'
import { searchCrates } from './searchCrates.js'
import { siteDescription, siteLogo, siteName } from './site.js'
import { crateHref } from './useHash.js'

export default function HomePage() {
  const [search, setSearch] = useState('')
  const found = searchCrates(crates, search)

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

        <input
          className="search"
          type="search"
          aria-label="Search crates"
          placeholder="Search crates"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {categories.map((category) => (
          <CrateTiles
            key={category.id}
            category={category}
            crates={found.filter((crate) => crate.category === category)}
          />
        ))}
        <p role="status">{found.length === 0 && 'No crates match your search.'}</p>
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
