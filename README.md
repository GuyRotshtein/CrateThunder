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

## Editing crates in the browser

1. Create a file named `.env.local` next to `package.json`, with a password you choose:

   ```
   ADMIN_PASSWORD=your password here
   ```

2. Run `npm run dev` and press "Edit crates" on the homepage.

You can add, edit and delete rewards, and change a crate's details. "Save" writes to the
crate files in `src/crates/`, so commit and push them like changes made by hand. The page
only exists in `npm run dev`. The built site doesn't have it. Git ignores `.env.local`,
so the password stays on your computer.

The code is in `src/admin/` (the page) and `admin/` (what saves the files).

## Editing by hand

To add a crate, see [src/crates/README.md](src/crates/README.md). To add icons
for the rewards, see [src/icons/README.md](src/icons/README.md). To use your own
sounds, see [src/sounds/README.md](src/sounds/README.md). The names, nations and
other details of vehicles are explained in [src/vehicles/README.md](src/vehicles/README.md).
The text on the info cards of wagers and orders is in `src/wagers.js` and `src/orders.js`.

The site's name, description and logo are set in [src/site.js](src/site.js). The logo
is a temporary one, [public/logo.svg](public/logo.svg).
