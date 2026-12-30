# Adding a crate

1. Create a `.js` file in the folder for its category. It gets its own tile on the homepage by itself.
   - `ge/` for crates bought with Golden Eagles
   - `sl/` for crates bought with Silver Lions
   - `regular/` for Update crates, opened with a key
2. Put its picture in `public/crates/` and write the file name in `image`. Without
   an `image`, the crate shows the placeholder.

If something is missing or the chances don't add up, the homepage shows what to fix.
`npm test` checks every crate file too.

## GE or SL crate

```js
export default {
  name: 'Example Box',
  year: 2026,
  image: 'example_sl_2026.png',
  price: 60000,
  odds: 'estimated',
  source: 'https://warthunder.com/en/news',

  prizes: [
    {
      oneOf: [
        { chance: 60, type: 'silver', amount: 30000 },
        { chance: 25, type: 'booster', amount: 1, currency: 'RP', percent: 50, matches: 1 },
        { chance: 14, type: 'item', kind: 'Decal', name: 'Example decal' },
        { chance: 1, type: 'vehicle', id: 'us_t30' },
      ],
    },
  ],
}
```

## Update crate

The same, but `price` is the number of keys. Leave it out for one key.

```js
export default {
  name: 'Example Trophy',
  odds: 'estimated',

  prizes: [
    {
      oneOf: [
        { chance: 1, type: 'vehicle', id: 'ussr_kv_220' },
        { type: 'skin', vehicle: 'us_t25', name: 'First skin' },
        { type: 'skin', vehicle: 'fr_arl_44', name: 'Second skin' },
      ],
    },
  ],
}
```

### Skin trophies from the Market

These give one of 40 skins, or rarely a vehicle. `regular/spectre_35.js` is one to copy:

1. List its skins in a file in `pools/`, like `pools/spectre_35_skins.js`.
2. For the vehicles, use `pools/skin_trophy_vehicles.js`, which every trophy can share.
3. Run `npm run add-vehicles` to add the vehicles the skins are for.

`layout: 'trophy'` gives it the page with the list of contents and the spinning reel.
`keyImage` is the picture of its key.

## Fields

- `odds`: `'official'` if Gaijin published the chances, `'estimated'` if you chose them.
- `image`: a file in `public/crates/`, or a full address that starts with `https://`.
- `source`: optional link to where the contents or odds come from.
- `date`: optional release date, such as `'2026-12-18'`. The homepage sorts by it, or by
  `year` without it. Add it to put crates from the same year in the right order.
- `maxOpen`: the most crates that can be opened at once. SL crates allow 10 without it,
  and `maxOpen: 20` allows 20. Other crates open one at a time.
- `prizes`: each entry is rolled separately and gives one item from its `oneOf` list.
  - A `oneOf` list with a single item always gives that item.
  - The chances in a `oneOf` list must add up to 100. Items without a `chance` share
    what is left equally.
  - Add `chance: 15` next to `oneOf` if the prize only drops in 15% of crates, and
    `guaranteedEvery: 14` if it must drop at least once every 14 crates.
- `milestones`: optional rewards for the number of crates opened, such as
  `[{ crates: 3, name: 'Example decal' }]`.

## Item types

| `type` | Also needs |
| --- | --- |
| `premium` | `amount` (days) |
| `silver` | `amount` |
| `gold` | `amount` (Golden Eagles) |
| `booster` | `amount`. See [Boosters](#boosters) |
| `backup` | `amount` |
| `talisman` | `rank` |
| `wager` | `name`, such as `'Wing Breaker'` |
| `order` | `name`, such as `'Blind Hunt'` |
| `vehicle` | `id`. See [Vehicles](#vehicles) |
| `skin` | `vehicle` (the id of the vehicle it's for) and `name`. See [Skins](#skins) |
| `item` | `kind` (such as `'Decal'`), `name` |

Each reward gets its icon by itself. See [the icon guide](../icons/README.md) for the
file names and for the names of the wagers and orders.

Any item can also have a `description`, which its info card shows.

## Vehicles

A vehicle only needs its `id`, which is the last part of its address on the
[War Thunder Wiki](https://wiki.warthunder.com): the T30 is at
`wiki.warthunder.com/unit/us_t30`, so its id is `us_t30`. Its name, nation, class and
pictures come by themselves.

If the vehicle isn't in `src/vehicles/vehicles.json` yet, add it to your crate file and
run `npm run add-vehicles`. See [the vehicle guide](../vehicles/README.md).

## Skins

```js
{ type: 'skin', vehicle: 'us_t25', name: 'Tomcat', picture: 'https://...' }
```

- `picture` is optional and is the full address of a picture. Without it, the skin shows
  the picture of its vehicle.
- `thumb` is an optional small picture for the list of contents and the reel, in
  `public/skins/`. Without it they load the big one, which is slower.
- Skins are `'Uncommon'` (green) unless you set another `rarity`. Vehicles in a trophy are
  `'Ultra Rare'` (purple).
- Every skin has the tag `'User-generated'`. For more, list them all, as in
  `tags: ['Fictional', 'User-generated']`.
- `name` and `vehicle` can be left out while you don't know them. The page then says that
  the name is missing.

To use a file of your own, set `icon` instead, as in
[the icon guide](../icons/README.md#a-different-icon-for-one-reward).

## Boosters

`{ chance: 20, type: 'booster', amount: 1 }` gives a random booster. The page picks RP
or SL, then the size with its number of matches, from the lists in
[`src/boosters.js`](../boosters.js). Change the `chance` numbers there to make a
booster more or less common in every crate that doesn't list its own sizes.

If a crate only gives some boosters, list them in `sizes`, as `sl/snowman_sl_2026.js`
does. A size with twice the `chance` of another drops twice as often:

```js
{
  chance: 20,
  type: 'booster',
  amount: 1,
  sizes: [
    { percent: 20, matches: 10, chance: 2 },
    { percent: 50, matches: 1, chance: 1 },
  ],
}
```

If a crate always gives the same booster, add what is known:

- `percent` and `matches`, such as `percent: 100, matches: 3`
- `currency`, either `'RP'` or `'SL'`

## Sharing chances

To share one chance equally between many items, put them in a list and use `split`.
`sl/snowman_sl_2026.js` does this:

```js
import { split } from '../split.js'

const orders = [
  { type: 'order', name: 'Avenger' },
  { type: 'order', name: 'Blind Hunt' },
]

// Then, inside oneOf: 10% for an order, so 5% for each.
...split(10, orders),
```

If the odds are per rank and not per vehicle, give a `vehicle` a `rank` and a `from`
list. `ge/holiday_ge_2024.js` does this with a list from `pools/`. Vehicles from a list
never repeat, and the price is refunded once every vehicle of the rank is owned.
