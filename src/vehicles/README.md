# Vehicles

`vehicles.json` has one line for each vehicle, by its id. Crate files only use the id.

```json
"d_510c": {"name":"D.510C","nation":"China","class":"Fighter","rank":1,"battleRating":1.7,"tags":[],"rarity":"","status":"Premium"}
```

| Field | |
| --- | --- |
| `name`, `nation`, `class`, `rank` | `nation` also picks the flag, from `src/flags/` |
| `battleRating` | The one for Arcade Battles |
| `tags` | Other classes the wiki lists, such as `"Jet fighter"`. Add your own if you like |
| `rarity` | Such as `"Ultra Rare"`, which turns the glow and name purple. The wiki doesn't list it, so fill it in by hand |
| `status` | `"Premium"` or `"Event"` |
| `description` | Optional text for the end of the info card |

## Adding vehicles

Put the vehicle's id in a crate file, then run:

```sh
npm run add-vehicles
```

It gets every missing vehicle from the War Thunder Wiki, and never changes the ones that
are already here, so your own edits are safe. To add one that isn't in a crate:

```sh
npm run add-vehicles us_t30
```

## Pictures

They load from the War Thunder Wiki. The address is in `pictures.js`. To use your own,
see [the icon guide](../icons/README.md#vehicles).
