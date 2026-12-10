# Meowbot prototype

Coded prototype of the Meowbot app concept (SI 407 final). Vite, React and TypeScript.

    npm install
    npm run dev      # http://localhost:3016
    npm run build    # static site in dist/

## Where things are

- `src/App.tsx`: every screen and the navigation between them
- `src/Recorder.tsx`: the hold-to-record paw
- `src/art.tsx`: the cat, paw, bowl, yarn and icons. Replace these with collected assets.
- `src/styles.css`: light and dark colors copied from the Figma variables

## GitHub Pages

    npm run deploy

This builds the site and pushes `dist/` to a `gh-pages` branch. In the repo, set Settings, Pages, Source to that branch.
`src/bencho/` (a Bencho Pro block) is ignored by git because its licence does not allow redistributing the source, so the site has to be built on this machine and not by GitHub Actions.
