# Reward icons

Save your icon as a `.png` next to its placeholder `.svg`, with the same name. The
page then uses the `.png` by itself, for example `golden_eagles.png` instead of
`golden_eagles.svg`. Icons can be any size and shape. `.avif`, `.webp` and
`.jpg` work too.

Git ignores `.png` files in this folder, so they stay on your computer and are not
uploaded by accident. The other types are not ignored.

| Icon | Used for |
| --- | --- |
| `silver_1k` | Silver Lions, up to 99,999 |
| `silver_100k` | Silver Lions, 100,000 to 999,999 |
| `silver_1m` | Silver Lions, 1,000,000 and up |
| `golden_eagles` | Golden Eagles |
| `premium` | Premium time |
| `booster` | Background of every booster, without the number |
| `booster_rp` | Research Points, in the bottom right corner of a booster |
| `booster_sl` | Silver Lions, in the bottom right corner of a booster |
| `backup` | Universal backups |
| `talisman` | Talismans |
| `key` | Keys refunded by an Update crate |
| `item` | Decals, decorations and other items |
| `wager` | Wagers without an icon in `wagers/` |
| `order` | Orders that aren't in `src/orders.js` |
| `vehicle` | Vehicles whose picture can't be loaded |

## Boosters

The page puts a booster together from `booster`, its number, and `booster_rp` or
`booster_sl`, so there's no picture for each size. The number is made of
these pictures in `digits/`, named like the game's own files:

- `item_num_0` to `item_num_9`
- `item_plus` and `item_percent`, for the `+` and `%`

They are already tilted, and the page only places them. The place and size of every part
are at the top of `src/RewardPicture.jsx`.

## Orders

An order is the star `items_orders_bg` with an icon on it, both in `orders/` and named like
the game's own files:

| Icon | Order |
| --- | --- |
| `items_orders_ace` | AAA |
| `items_orders_bomberman` | Antimech |
| `items_orders_revenge` | Avenger |
| `items_orders_score` | Be the Best! |
| `items_orders_rus_roulette` | Blind Hunt |
| `items_orders_streaks_master` | Domination |
| `items_orders_universal` | Jack of All Trades |
| `items_orders_rocketman` | Multistrike |

`icon` in `src/orders.js` sets which order gets which icon.

## Wagers

`wagers/` has one icon for each type. The file name is the name in the
crate file, in lower case with `_` between words: `Wing Breaker` uses
`wagers/wing_breaker`. To add a type, add an icon with its name.

## Vehicles

Vehicle pictures load from the War Thunder Wiki by themselves. To use your own instead,
name it after the vehicle's `id`:

- `vehicles/large/d_510c.png` for the big picture
- `vehicles/d_510c.png` for the small icon on the info card. Without a big picture of
  your own, the reward shows this one too.

To see the id of every vehicle, and which ones have a picture of your own:

```sh
npm run vehicle-icons
npm run vehicle-icons tiger
```

The second line shows only names that contain "tiger".

## A different icon for one reward

Set `icon` on the reward in its crate file, without the file extension:

```js
{ chance: 1, type: 'item', kind: 'Decal', name: 'Example decal', icon: 'example_decal' }
```
