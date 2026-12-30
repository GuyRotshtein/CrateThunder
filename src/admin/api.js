// Talks to the part of the admin page that runs in "npm run dev". See admin/plugin.js.
const KEY = 'admin-token'

// Kept until the tab closes, so a reload doesn't ask for the password again.
const token = () => sessionStorage.getItem(KEY)

async function ask(path, body) {
  let response
  try {
    response = await fetch(`/api/admin${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${token()}` },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('No answer. Is "npm run dev" still running?')
  }
  const answer = await response.json()
  if (!response.ok) throw Object.assign(new Error(answer.error ?? 'Sign in first.'), answer)
  return answer
}

export const loadCrates = () => ask('/crates')
export const saveChanges = (changes) => ask('/crates', changes)

export async function signIn(password) {
  const answer = await ask('/sign-in', { password })
  sessionStorage.setItem(KEY, answer.token)
}
