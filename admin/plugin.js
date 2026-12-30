// The part of the admin page that runs on your computer, inside "npm run dev". The built
// site doesn't have it, or the page.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { readWiki } from '../scripts/wiki.js'
import { AdminError, readCrates, saveCrates } from './crateData.js'

const LARGEST_REQUEST = 5_000_000

// The password in .env.local, which git ignores and Vite never sends to the browser.
export function readPassword(root) {
  try {
    const text = readFileSync(join(root, '.env.local'), 'utf8')
    const line = text.match(/^\uFEFF?[ \t]*ADMIN_PASSWORD[ \t]*=(.*)$/m)?.[1].trim() ?? ''
    return line.replace(/^(["'])(.*)\1$/, '$2')
  } catch {
    return ''
  }
}

const digest = (text) => createHash('sha256').update(text).digest()
const isSame = (a, b) => timingSafeEqual(digest(a), digest(b))

async function readBody(request) {
  const parts = []
  let size = 0
  for await (const part of request) {
    size += part.length
    if (size > LARGEST_REQUEST) throw new AdminError('That is too much to save at once.')
    parts.push(part)
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString('utf8'))
  } catch {
    throw new AdminError('The request could not be read.')
  }
}

// Answers the page's requests. Everything except signing in needs a token, which only the
// right password gives. `loadPrepareCrate` gets the current version of prepareCrate.
export function createAdminHandler({ root, loadPrepareCrate, wiki = readWiki, delay = 1000 }) {
  // Each token with the password it was given for, so changing the password ends them all.
  const tokens = new Map()
  let lastTry = Promise.resolve()
  let lastSave = Promise.resolve()

  async function signIn(request) {
    const { password } = await readBody(request)
    const expected = readPassword(root)
    if (!expected) return [403, { needsSetup: true }]
    if (!isSame(String(password ?? ''), expected)) return [401, { error: 'Wrong password.' }]
    const token = randomBytes(32).toString('hex')
    tokens.set(token, expected)
    return [200, { token }]
  }

  // One try at a time, with a wait after a wrong one, so passwords can't be guessed fast.
  function signInSlowly(request) {
    const attempt = lastTry.then(() => signIn(request))
    lastTry = attempt.then(([status]) => status === 401 && wait(delay)).catch(() => {})
    return attempt
  }

  async function answer(request) {
    const path = request.url.split('?')[0]
    if (request.method === 'POST' && path === '/sign-in') return signInSlowly(request)
    const password = readPassword(root)
    if (!password) return [403, { needsSetup: true }]
    const token = request.headers.authorization?.replace(/^Bearer /, '')
    if (!token || tokens.get(token) !== password) return [401, { needsSignIn: true }]

    if (path !== '/crates') return [404, { error: 'Not found.' }]
    const { prepareCrate } = await loadPrepareCrate()
    if (request.method === 'GET') return [200, readCrates(root, prepareCrate)]
    if (request.method !== 'POST') return [405, { error: 'Not allowed.' }]
    const changes = await readBody(request)
    const save = lastSave.then(() => saveCrates(root, changes, { prepareCrate, readWiki: wiki }))
    lastSave = save.catch(() => {})
    return [200, await save]
  }

  return async (request, response) => {
    let status
    let body
    try {
      ;[status, body] = await answer(request)
    } catch (error) {
      if (!(error instanceof AdminError)) console.error(error)
      status = error instanceof AdminError ? 400 : 500
      body = { error: error.message }
    }
    response.statusCode = status
    response.setHeader('Content-Type', 'application/json')
    response.setHeader('Cache-Control', 'no-store')
    response.end(JSON.stringify(body))
  }
}

export const adminPlugin = () => ({
  name: 'crate-admin',
  apply: 'serve',
  configureServer(server) {
    const handler = createAdminHandler({
      root: server.config.root,
      loadPrepareCrate: () => server.ssrLoadModule('/src/crates/prepareCrate.js'),
    })
    server.middlewares.use('/api/admin', handler)
  },
})
