import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { prepareCrate } from '../src/crates/prepareCrate.js'
import { readCrates, saveCrates } from './crateData.js'
import { createAdminHandler, readPassword } from './plugin.js'

const project = fileURLToPath(new URL('..', import.meta.url))
const SPECTRE = 'src/crates/pools/spectre_35_skins.js'
const SNOWMAN = 'src/crates/sl/snowman_sl_2026.js'

// Skins that stay the same for the tests when the real ones are edited.
const SKINS = `const thumb = (file) => \`/skins/spectre_35/\${file}.webp\`

const namedSkins = [
  { type: 'skin', vehicle: 'su_35s', name: '901', thumb: thumb('su_35s') },
  { type: 'skin', vehicle: 'cn_t_34_85_tpo_50', name: 'Firefighter', thumb: thumb('t_34_85_tpo_50'), picture: 'https://example.com/a.jpg' },
  { type: 'skin', vehicle: 'sw_patria_bmp_3', name: 'Näcken', thumb: thumb('amv_bmp_3') },
  { type: 'skin', vehicle: 'germ_pzkpfw_vi_ausf_b_tiger_iip', name: 'Haustenbeck Trials', thumb: thumb('tiger_2_p') },
]

// Add a "name" to these.
const unnamedSkins = [
  { type: 'skin', vehicle: 'jp_type_93', thumb: thumb('type_93') },
]

export const spectre35Skins = [...namedSkins, ...unnamedSkins]
`

// A copy of the crate files, so the tests can change them.
function copyFiles(t, skins = SKINS) {
  const root = mkdtempSync(join(tmpdir(), 'crates-'))
  t.after(() => rmSync(root, { recursive: true }))
  for (const folder of ['src/crates', 'src/vehicles', 'public/skins', 'public/crates']) {
    cpSync(join(project, folder), join(root, folder), { recursive: true })
  }
  if (skins) writeFileSync(join(root, SPECTRE), skins)
  return root
}

const noWiki = async () => assert.fail('The wiki should not be needed.')
const save = (root, changes, readWiki = noWiki) =>
  saveCrates(
    root,
    { version: readCrates(root, prepareCrate).version, ...changes },
    { prepareCrate, readWiki },
  )
const crateOf = (root, id) => readCrates(root, prepareCrate).crates.find((crate) => crate.id === id)
const textOf = (root, file) => readFileSync(join(root, file), 'utf8')
const entriesOf = (crate) => crate.prizes.flatMap(({ entries, pickedFrom }) => [...entries, ...pickedFrom.flat()])
const find = (crate, wanted) =>
  entriesOf(crate).find(({ values }) =>
    Object.entries(wanted).every(([key, value]) => values[key] === value),
  )

// The lines that are only in the first or only in the second text.
function diff(before, after) {
  const [a, b] = [before.split('\n'), after.split('\n')]
  return {
    gone: a.filter((line) => !b.includes(line)),
    added: b.filter((line) => !a.includes(line)),
  }
}

test('the admin page can read every crate, exactly as the site does', async (t) => {
  const root = copyFiles(t, null)
  for (const crate of readCrates(root, prepareCrate).crates) {
    assert.equal(crate.unreadable ?? crate.problem, undefined, crate.id)
    const { default: content } = await import(`../${crate.file}`)
    assert.equal(crate.prizes.length, content.prizes.length)
    crate.prizes.forEach(({ entries }, index) => {
      const { oneOf } = content.prizes[index]
      assert.equal(entries.length, oneOf.length)
      entries.forEach((entry, i) => {
        for (const [key, value] of Object.entries(entry.values)) {
          assert.deepEqual(value, oneOf[i][key])
        }
        assert.ok(entry.edit && entry.ref && entry.list, `${crate.id}, item ${i + 1}`)
      })
    })
  }
})

test('editing a skin changes only its own line', async (t) => {
  const root = copyFiles(t)
  const before = textOf(root, SPECTRE)
  const { edit } = find(crateOf(root, 'regular/spectre_35'), { name: 'Näcken' })
  const description = 'AMV (BMP-3) "Nacken", it\'s in winter camouflage.'
  await save(root, { edits: { [edit]: { tags: ['Uncommon', ' Semihistorical '], description } } })

  const { gone, added } = diff(before, textOf(root, SPECTRE))
  assert.equal(gone.length, 1)
  assert.deepEqual(added, [
    `  { type: 'skin', vehicle: 'sw_patria_bmp_3', name: 'Näcken', thumb: thumb('amv_bmp_3'), tags: ['Uncommon', 'Semihistorical'], description: 'AMV (BMP-3) "Nacken", it\\'s in winter camouflage.' },`,
  ])
  const { values } = find(crateOf(root, 'regular/spectre_35'), { name: 'Näcken' })
  assert.equal(values.description, description)
})

test('a field can be emptied, and a new one goes to its usual place', async (t) => {
  const root = copyFiles(t)
  const crate = crateOf(root, 'regular/spectre_35')
  const named = find(crate, { name: 'Firefighter' })
  const unnamed = find(crate, { vehicle: 'jp_type_93' })
  await save(root, {
    edits: { [named.edit]: { picture: null }, [unnamed.edit]: { name: 'New name' } },
  })
  const text = textOf(root, SPECTRE)
  assert.ok(text.includes(`name: 'Firefighter', thumb: thumb('t_34_85_tpo_50') },`))
  assert.ok(text.includes(`vehicle: 'jp_type_93', name: 'New name', thumb: thumb('type_93') },`))
})

for (const newLine of ['\n', '\r\n']) {
  test(`skins can be added and deleted, with ${JSON.stringify(newLine)} lines`, async (t) => {
    const root = copyFiles(t)
    const before = textOf(root, SPECTRE).replaceAll('\n', newLine)
    writeFileSync(join(root, SPECTRE), before)
    const crate = crateOf(root, 'regular/spectre_35')
    const last = find(crate, { name: 'Haustenbeck Trials' })
    const first = find(crate, { name: '901' })
    await save(root, {
      deletes: [last.ref, first.ref],
      adds: [
        { list: last.list, values: { type: 'skin', vehicle: 'us_t30', name: 'One' } },
        { list: last.list, values: { type: 'skin', vehicle: 'us_t30', name: "Two's" } },
      ],
    })
    const after = textOf(root, SPECTRE)
    const { gone, added } = diff(before, after)
    const end = newLine === '\r\n' ? '\r' : ''
    assert.equal(gone.length, 2)
    assert.deepEqual(added, [
      `  { type: 'skin', vehicle: 'us_t30', name: 'One' },${end}`,
      `  { type: 'skin', vehicle: 'us_t30', name: "Two's" },${end}`,
    ])
    assert.equal(find(crateOf(root, 'regular/spectre_35'), { name: '901' }), undefined)
  })
}

test('a skin for a new vehicle gets the vehicle from the wiki', async (t) => {
  const root = copyFiles(t)
  const { list } = find(crateOf(root, 'regular/spectre_35'), { name: '901' })
  const adds = [
    { list, values: { type: 'skin', vehicle: 'https://wiki.warthunder.com/unit/new_one', name: 'A' } },
  ]
  await assert.rejects(save(root, { adds }, async () => new Map()), /no vehicle "new_one"/)
  const vehicle = { name: 'New One', nation: 'USA', class: 'Fighter', rank: 1, tags: [] }
  await save(root, { adds }, async () => new Map([['new_one', vehicle]]))
  assert.ok(textOf(root, SPECTRE).includes(`{ type: 'skin', vehicle: 'new_one', name: 'A' },`))
  assert.deepEqual(JSON.parse(textOf(root, 'src/vehicles/vehicles.json')).new_one, vehicle)
})

test('lists of plain names and ids can be changed too', async (t) => {
  const root = copyFiles(t)
  const snowman = crateOf(root, 'sl/snowman_sl_2026')
  const smoke = find(snowman, { kind: 'Aerobatic smoke' })
  const decal = find(snowman, { kind: 'Decal' })
  const [retired] = entriesOf(crateOf(root, 'ge/holiday_ge_2026')).filter(({ values }) => values.retired)
  const deleted = find(crateOf(root, 'ge/holiday_ge_2026'), { id: 'd_510c' })
  await save(root, {
    edits: { [decal.edit]: { name: 'Better decal' }, [retired.edit]: { id: 'us_t30' } },
    deletes: [smoke.ref, deleted.ref],
    adds: [{ list: decal.list, values: { name: 'Newest decal' } }],
  })
  const after = crateOf(root, 'sl/snowman_sl_2026')
  assert.ok(find(after, { kind: 'Decal', name: 'Better decal' }))
  assert.ok(find(after, { kind: 'Decal', name: 'Newest decal' }))
  assert.equal(find(after, { kind: 'Aerobatic smoke' }), undefined)
  assert.ok(textOf(root, SNOWMAN).includes('[...navalFlags]'))
  const holiday = crateOf(root, 'ge/holiday_ge_2026')
  assert.equal(find(holiday, { id: 'us_t30' }).values.retired, true)
  assert.equal(find(holiday, { id: 'd_510c' }), undefined)
})

test('chances are saved together, and only if they add up', async (t) => {
  const root = copyFiles(t)
  const trophy = crateOf(root, 'regular/spectre_35')
  const skin = find(trophy, { type: 'skin' })
  const vehicle = find(trophy, { type: 'vehicle' })
  const before = textOf(root, 'src/crates/regular/spectre_35.js')
  await assert.rejects(save(root, { shares: { [vehicle.share]: 2 } }), /add up to 101%/)
  assert.equal(textOf(root, 'src/crates/regular/spectre_35.js'), before)
  await save(root, { shares: { [vehicle.share]: 2, [skin.share]: 98 } })
  assert.ok(textOf(root, 'src/crates/regular/spectre_35.js').includes('...split(98, ['))

  const holiday = find(crateOf(root, 'ge/holiday_ge_2026'), { chance: 5, type: 'premium' })
  await save(root, {
    edits: { [holiday.edit]: { chance: 4 } },
    adds: [{ list: holiday.list, values: { type: 'gold', amount: 50, chance: 1 } }],
  })
  const text = textOf(root, 'src/crates/ge/holiday_ge_2026.js')
  assert.ok(text.includes(`backup', amount: 5 },\n        { chance: 1, type: 'gold', amount: 50 },\n`))
})

test('the details of a crate can be changed without losing its comments', async (t) => {
  const root = copyFiles(t)
  const file = 'src/crates/regular/spectre_35.js'
  const before = textOf(root, file)
  const { edit } = crateOf(root, 'regular/spectre_35')
  await save(root, { edits: { [edit]: { name: 'Spectre', date: null, price: 2 } } })
  const { gone, added } = diff(before, textOf(root, file))
  assert.deepEqual(gone, [`  name: 'Spectre 35 Trophy',`, `  date: '2026-12-23',`])
  assert.deepEqual(added, [`  name: 'Spectre',`, '  price: 2,'])
})

test('a save is refused if a file changed in the meantime, or a value is wrong', async (t) => {
  const root = copyFiles(t)
  const { version } = readCrates(root, prepareCrate)
  const { edit } = find(crateOf(root, 'regular/spectre_35'), { name: '901' })
  const saveWith = (values) => save(root, { edits: { [edit]: values } })
  await assert.rejects(saveWith({ thumb: '/skins/missing.webp' }), /no picture/)
  await assert.rejects(saveWith({ picture: 'javascript:alert(1)' }), /picture address/)
  await assert.rejects(saveWith({ 'x: evil()': 'a' }), /can't be changed/)
  await assert.rejects(save(root, { deletes: ['src/site.js@0-5'] }), /no place/)
  writeFileSync(join(root, SPECTRE), `${textOf(root, SPECTRE)}// By hand\n`)
  await assert.rejects(save(root, { version, edits: { [edit]: { name: 'A' } } }), /outside this page/)
})

test('nothing can be read or saved without the password', async (t) => {
  const root = copyFiles(t)
  const handler = createAdminHandler({ root, loadPrepareCrate: async () => ({ prepareCrate }), delay: 0 })
  const server = createServer(handler).listen(0)
  t.after(() => server.close())
  await new Promise((resolve) => server.once('listening', resolve))
  const ask = async (path, options) => {
    const response = await fetch(`http://localhost:${server.address().port}${path}`, options)
    return [response.status, await response.json()]
  }
  const signIn = (password) => ask('/sign-in', { method: 'POST', body: JSON.stringify({ password }) })

  assert.deepEqual(await signIn(''), [403, { needsSetup: true }])
  assert.deepEqual(await ask('/crates'), [403, { needsSetup: true }])

  writeFileSync(join(root, '.env.local'), 'OTHER=1\r\nADMIN_PASSWORD=p@ss #1$x\r\n')
  assert.equal(readPassword(root), 'p@ss #1$x')
  assert.equal((await signIn('wrong'))[0], 401)
  assert.equal((await ask('/crates'))[0], 401)
  assert.equal((await ask('/crates', { method: 'POST', body: '{}' }))[0], 401)
  assert.equal((await ask('/crates', { headers: { authorization: 'Bearer nope' } }))[0], 401)

  const [status, { token }] = await signIn('p@ss #1$x')
  assert.equal(status, 200)
  const headers = { authorization: `Bearer ${token}` }
  assert.equal((await ask('/crates', { headers }))[0], 200)

  writeFileSync(join(root, '.env.local'), 'ADMIN_PASSWORD=new')
  assert.equal((await ask('/crates', { headers }))[0], 401)
})
