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
for the rewards, see [src/icons/README.md](src/icons/README.md).

The site's name, description and logo are set in [src/site.js](src/site.js). The logo
is a temporary one, [public/logo.svg](public/logo.svg).
