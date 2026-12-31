# CrateThunder
War Thunder crate opening simulation

## Development

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

`npm run build` creates the production site in `dist`. `npm test` checks the crate
files and their odds.

To add a crate, see [src/crates/README.md](src/crates/README.md). To add icons
for the rewards, see [src/icons/README.md](src/icons/README.md). To use your own
sounds, see [src/sounds/README.md](src/sounds/README.md). The names, nations and
other details of vehicles are explained in [src/vehicles/README.md](src/vehicles/README.md).
The text on the info cards of wagers and orders is in `src/wagers.js` and `src/orders.js`.

What you open is saved in the browser, separately for each crate, under the name of the
crate's file. Renaming a crate file makes that crate start from zero. "Start over" on a
crate's page deletes its save.

The site's name, description and logo are set in [src/site.js](src/site.js). The logo
is a temporary one, [public/logo.svg](public/logo.svg).
