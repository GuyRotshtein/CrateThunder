import { useState } from 'react'
import { describeItem } from '../describeItem.js'
import { formatPercent, rankName } from '../format.js'
import { smallPicturesFor } from '../icons/index.js'
import Picture from '../Picture.jsx'
import vehicles from '../vehicles/vehicles.json'
import {
  addItem,
  editAdded,
  editField,
  editShare,
  removeAdded,
  toggleDelete,
} from './draft.js'
import Fields, { Field } from './Fields.jsx'
import { crateFields, fieldsFor, milestoneFields, prizeFields, rewardTypes } from './fields.js'

// More exact than on the rest of the site, to see what is missing from 100%.
const totalText = (chance) => `${Number(chance.toFixed(2))}%`

const wikiName = (id) => vehicles[id] ?? { name: id }

// The reward as the rest of the site knows it, with the details of its vehicle.
function fill(values) {
  if (values.type === 'vehicle') return { ...wikiName(values.id), ...values }
  if (values.type === 'skin' && values.vehicle) {
    return { ...values, vehicle: { ...wikiName(values.vehicle), id: values.vehicle } }
  }
  return values
}

const isComplete = (values) =>
  fieldsFor(values).every(({ id, required }) => !required || values[id])

function titleOf(values, picksFromList) {
  if (picksFromList) return `${rankName(values.rank)} vehicle from the list below`
  if (!values.type) return `${values.name ?? 'New reward'} (after ${values.crates ?? '?'} crates)`
  if (!isComplete(values)) return `New ${rewardTypes[values.type].label.toLowerCase()}`
  if (values.type === 'booster' && !values.percent) return 'Random booster'
  const text = describeItem(fill(values), {})
  return [text.kind, text.name].filter(Boolean).join(' ')
}

function detailOf(values) {
  const { nation, rank } = fill(values)
  return [
    values.type === 'vehicle' && [nation, rank && rankName(rank)].filter(Boolean).join(', '),
    values.retired && 'no longer sold',
  ]
    .filter(Boolean)
    .join(', ')
}

function Row({ values, picksFromList, chance, state, open, onToggle, children, actions }) {
  const pictures = values.type && !picksFromList && isComplete(values) ? smallPicturesFor(fill(values), {}) : []
  return (
    <li className={`admin-row ${state ?? ''}`}>
      <div className="admin-line">
        {pictures.length > 0 && (
          <Picture key={pictures[0]} sources={pictures} loading="lazy" width="72" height="44" />
        )}
        <div className="admin-title">
          <strong>{titleOf(values, picksFromList)}</strong>
          <span>{detailOf(values)}</span>
        </div>
        {state && <span className="admin-state">{state}</span>}
        {chance && <span className="admin-chance">{chance}</span>}
        {onToggle && (
          <button aria-expanded={open} onClick={onToggle}>
            {open ? 'Close' : 'Edit'}
          </button>
        )}
        {actions}
      </div>
      {open && children}
    </li>
  )
}

function Entry({ entry, chance, draft, onChange, allFields }) {
  const [open, setOpen] = useState(false)
  const { ref, edit, values, picksFromList } = entry
  if (!ref) return null
  const deleted = draft.deletes.includes(ref)
  const current = { ...values, ...draft.edits[edit] }
  const fields = (allFields ?? fieldsFor(values, true)).filter(({ id }) => entry.fields.includes(id))
  return (
    <Row
      values={current}
      picksFromList={picksFromList}
      chance={chance}
      state={deleted ? 'deleted' : draft.edits[edit] ? 'changed' : undefined}
      open={open && !deleted}
      onToggle={edit && fields.length > 0 && !deleted ? () => setOpen(!open) : undefined}
      actions={
        <button onClick={() => onChange(toggleDelete(draft, ref))}>
          {deleted ? 'Undo' : 'Delete'}
        </button>
      }
    >
      <Fields
        fields={fields}
        values={current}
        onChange={(field, value) => onChange(editField(draft, edit, values, field, value))}
      />
    </Row>
  )
}

function AddedEntry({ added, lists, chance, draft, onChange }) {
  const { id, list, values } = added
  const [open, setOpen] = useState(true)
  const { textField, hasChance } = lists[list]
  const isMilestone = !values.type
  const all = isMilestone ? milestoneFields : fieldsFor({ type: values.type }, hasChance)
  const fields = textField ? all.filter((field) => field.id === textField) : all
  return (
    <Row
      values={values}
      chance={chance}
      state="new"
      open={open}
      onToggle={() => setOpen(!open)}
      actions={<button onClick={() => onChange(removeAdded(draft, id))}>Delete</button>}
    >
      <Fields
        key={values.type}
        fields={fields}
        values={values}
        onChange={(field, value) =>
          onChange(editAdded(draft, id, { values: { ...values, [field]: value ?? undefined } }))
        }
      />
    </Row>
  )
}

// Picks what to add, and in which list of the file it goes if the group has several.
function AddButtons({ entries, crate, draft, onChange }) {
  const lists = [...new Set(entries.map(({ list }) => list).filter(Boolean))]
  const typeIn = (ref) => entries.find(({ list }) => list === ref).values.type
  const count = (type) => entries.filter(({ values }) => values.type === type).length
  const [type, setType] = useState(() =>
    lists.map(typeIn).toSorted((a, b) => count(b) - count(a)).at(0),
  )
  // A list of texts, such as decal names, only takes more of the same.
  const takes = (ref, wanted) => !crate.lists[ref].textField || typeIn(ref) === wanted
  const holds = (ref, wanted) =>
    entries.some(({ list, values }) => list === ref && values.type === wanted)
  const fitting = lists.filter((ref) => holds(ref, type))
  const choices = fitting.length > 0 ? fitting : lists.filter((ref) => takes(ref, type))
  const [chosen, setChosen] = useState('')
  const list = choices.includes(chosen) ? chosen : choices[0]
  if (lists.length === 0) return null

  const types = Object.keys(rewardTypes).filter((id) => lists.some((ref) => takes(ref, id)))
  const nameOf = (ref) => {
    const { name, base } = crate.lists[ref]
    return base?.kind ?? name ?? 'the crate file'
  }
  const base = crate.lists[list]?.base
  return (
    <div className="admin-add">
      {types.length > 1 && (
        <select aria-label="Type of reward" value={type} onChange={(event) => setType(event.target.value)}>
          {types.map((id) => (
            <option key={id} value={id}>
              {rewardTypes[id].label}
            </option>
          ))}
        </select>
      )}
      {choices.length > 1 && (
        <select aria-label="List" value={list} onChange={(event) => setChosen(event.target.value)}>
          {choices.map((ref) => (
            <option key={ref} value={ref}>
              in {nameOf(ref)}
            </option>
          ))}
        </select>
      )}
      <button
        disabled={!list}
        onClick={() => {
          const values = { ...(base ?? {}), type }
          if (['booster', 'backup'].includes(type)) values.amount = 1
          onChange(addItem(draft, list, values))
        }}
      >
        + Add {types.length > 1 ? 'reward' : rewardTypes[type].label.toLowerCase()}
      </button>
    </div>
  )
}

const LONG = 12

// Rewards that share one chance, that each have their own, or that a reward picks from.
function Group({ title, note, entries, shareRef, crate, draft, onChange, chanceOf }) {
  const [search, setSearch] = useState('')
  const lists = new Set(entries.map(({ list }) => list))
  const added = draft.adds.filter(({ list }) => lists.has(list))
  const alsoIn = [...new Set([...lists].flatMap((ref) => crate.lists[ref]?.alsoIn ?? []))]
  const matches = ({ values, picksFromList }) =>
    `${titleOf(values, picksFromList)} ${detailOf(values)}`.toLowerCase().includes(search.toLowerCase())
  return (
    <section className="admin-group">
      <header>
        <h3>{title}</h3>
        {shareRef && (
          <Field
            field={{ label: 'Chance of the whole group (%)', kind: 'number' }}
            value={draft.shares[shareRef] ?? entries[0].shareChance}
            onChange={(value) =>
              onChange(editShare(draft, shareRef, entries[0].shareChance, value))
            }
          />
        )}
        {entries.length > LONG && (
          <label className="admin-field">
            <span>Search</span>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
        )}
      </header>
      {note && <p className="note">{note}</p>}
      {alsoIn.length > 0 && (
        <p className="note">Changes here also show in {alsoIn.join(' and ')}, which has the same list.</p>
      )}
      <AddButtons entries={entries} crate={crate} draft={draft} onChange={onChange} />
      <ul>
        {added.toReversed().map((item) => (
          <AddedEntry
            key={item.id}
            added={item}
            lists={crate.lists}
            chance={chanceOf?.(item.values)}
            draft={draft}
            onChange={onChange}
          />
        ))}
        {entries.filter(matches).map((entry) => (
          <Entry
            key={entry.ref}
            entry={entry}
            chance={chanceOf?.({ ...entry.values, ...draft.edits[entry.edit] })}
            draft={draft}
            onChange={onChange}
          />
        ))}
      </ul>
    </section>
  )
}

function Prize({ prize, title, crate, draft, onChange }) {
  const { entries } = prize
  const direct = entries.filter(({ share }) => !share)
  const shares = [...Map.groupBy(entries.filter(({ share }) => share), ({ share }) => share)]
  const kept = (list) => list.filter(({ ref }) => !draft.deletes.includes(ref))
  const addedTo = (list) => {
    const refs = new Set(list.map((entry) => entry.list))
    return draft.adds.filter(({ list }) => refs.has(list))
  }

  const own = [
    ...kept(direct).map(({ values, edit }) => ({ ...values, ...draft.edits[edit] }).chance),
    ...addedTo(direct).map(({ values }) => values.chance),
  ]
  const total =
    own.reduce((sum, chance) => sum + (chance ?? 0), 0) +
    shares.reduce((sum, [ref, list]) => sum + (draft.shares[ref] ?? list[0].shareChance), 0)
  const blanks = own.filter((chance) => chance === undefined || chance === null).length
  const isWrong = blanks > 0 ? total >= 100 : Math.abs(total - 100) >= 0.01

  return (
    <section className="admin-prize">
      <h2>{title}</h2>
      {prize.edit && (
        <Fields
          fields={prizeFields}
          values={{ ...prize.values, ...draft.edits[prize.edit] }}
          onChange={(field, value) =>
            onChange(editField(draft, prize.edit, prize.values, field, value))
          }
        />
      )}
      <p className={isWrong ? 'problem' : 'note'}>
        {blanks === 1 && own.length === 1 && total === 0
          ? 'It has one reward, so that is always the one.'
          : blanks > 0
            ? `The chances add up to ${totalText(total)}. ${blanks} without a chance share the rest.`
            : `The chances add up to ${totalText(total)}.`}
        {isWrong && (blanks > 0 ? ' That leaves nothing for them.' : ' They must add up to 100%.')}
      </p>
      {direct.length > 0 && (
        <Group
          title="Rewards with their own chance"
          entries={direct}
          crate={crate}
          draft={draft}
          onChange={onChange}
          chanceOf={({ chance }) =>
            formatPercent(chance ?? Math.max(0, 100 - total) / Math.max(1, blanks))
          }
        />
      )}
      {shares.map(([ref, list]) => {
        const count = kept(list).length + addedTo(list).length
        const each = (draft.shares[ref] ?? list[0].shareChance) / Math.max(1, count)
        return (
          <Group
            key={ref}
            title={`${count} rewards that share a chance`}
            note={`${formatPercent(each)} each.`}
            entries={list}
            shareRef={ref}
            crate={crate}
            draft={draft}
            onChange={onChange}
          />
        )
      })}
      {prize.pickedFrom.map((list, index) => (
        <Group
          key={index}
          title="Vehicles to pick from"
          note="The rank of a vehicle decides which of the rewards above can give it."
          entries={list}
          crate={crate}
          draft={draft}
          onChange={onChange}
        />
      ))}
    </section>
  )
}

function Milestones({ crate, draft, onChange }) {
  const [{ list }] = crate.milestones
  return (
    <section className="admin-group">
      <h2>Rewards for opening many</h2>
      <div className="admin-add">
        <button onClick={() => onChange(addItem(draft, list, { crates: 1 }))}>+ Add reward</button>
      </div>
      <ul>
        {draft.adds
          .filter((added) => added.list === list)
          .map((added) => (
            <AddedEntry key={added.id} added={added} lists={crate.lists} draft={draft} onChange={onChange} />
          ))}
        {crate.milestones.map((entry) => (
          <Entry key={entry.ref} entry={entry} allFields={milestoneFields} draft={draft} onChange={onChange} />
        ))}
      </ul>
    </section>
  )
}

export default function CrateEditor({ crate, draft, onChange }) {
  if (crate.unreadable) {
    return (
      <p className="problem">
        {crate.unreadable} You can still change <strong>{crate.file}</strong> by hand.
      </p>
    )
  }
  return (
    <>
      <p className="note">
        Saved in <code>{crate.file}</code>
        {[...new Set(Object.values(crate.lists).map(({ file }) => file))]
          .filter((file) => file !== crate.file)
          .map((file) => (
            <span key={file}>
              {' '}
              and <code>{file}</code>
            </span>
          ))}
      </p>
      {crate.problem && <p className="problem">{crate.problem}</p>}
      {crate.edit && (
        <section className="admin-prize">
          <h2>Details</h2>
          <Fields
            fields={crateFields}
            values={{ ...crate.values, ...draft.edits[crate.edit] }}
            onChange={(field, value) =>
              onChange(editField(draft, crate.edit, crate.values, field, value))
            }
          />
        </section>
      )}
      {crate.prizes.map((prize, index) => (
        <Prize
          key={index}
          prize={prize}
          title={crate.prizes.length > 1 ? `Reward ${index + 1} of each crate` : 'Rewards'}
          crate={crate}
          draft={draft}
          onChange={onChange}
        />
      ))}
      {crate.milestones.length > 0 && (
        <Milestones crate={crate} draft={draft} onChange={onChange} />
      )}
    </>
  )
}
