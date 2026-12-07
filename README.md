# KathaYatra

KathaYatra is a Next.js story and scripture reader.

## Run locally

Use Node.js 24 LTS with the locked dependencies.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For production:

```bash
npm run build
npm start
```

## Project structure

- `app/` — Next.js routes, React components, data loading, and Tailwind styling.
- `content/` — editorial JSON and source metadata.
- `public/art/` — browser-served illustrations.
- `public/texts/` — offline scripture and epic reader assets.

The old Swift package, generated HTML renderer, Python build scripts, and legacy `ui/` renderer have been removed. Content updates now happen directly in `content/` and are loaded by the Next.js app.
