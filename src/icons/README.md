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
| `order` | Orders without an icon in `orders/` |
| `vehicle` | Vehicles whose picture can't be loaded |

## Boosters

The page puts a booster together from `booster`, its number, and `booster_rp` or
`booster_sl`, so there's no picture for each size.
The number is made of these pictures in `booster_numbers/`:

- `0` to `9`
- `plus` and `percent`, for the `+` and `%`. Delete the placeholder of one to leave it out.

Crop each picture close to the character, upright, with a transparent background. They are
all drawn at the same height, except that `plus` is a bit smaller. The place and size
of the number and the corner icon are at the top of `src/RewardPicture.jsx`.

## Wagers and orders

`wagers/` and `orders/` have one icon for each type. The file name is the name in the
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
