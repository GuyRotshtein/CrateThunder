import { categories } from './categories.js'
import { prepareCrate } from './prepareCrate.js'

// Every file in these folders is a crate. See README.md in this folder.
const files = import.meta.glob('./{ge,sl,regular}/*.js', { eager: true })

export const crates = []
export const brokenCrates = []

for (const [path, module] of Object.entries(files)) {
  const [, category, file] = path.split('/')
  try {
    crates.push(prepareCrate(category, file, module.default))
  } catch (error) {
    brokenCrates.push({ file: `src/crates/${category}/${file}`, problem: error.message })
  }
}

// Newest first, then by name.
crates.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.name.localeCompare(b.name))

export { categories }
