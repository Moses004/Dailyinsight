# Dailyinsight

Dailyinsight is a static MVP for a modern AI-assisted live feed blog. It includes a homepage, live story cards, editorial workflow preview, admin queue concept, and newsletter signup UI.

## Local development

```bash
npm run dev
```

The preview server runs at `http://localhost:5173` by default.

## Build

```bash
npm run build
```

The build script copies the static app into `dist/`.

## Vercel deployment

This repository includes `vercel.json` so Vercel knows to:

1. install with `npm install --ignore-scripts`,
2. run `npm run build`, and
3. deploy the generated `dist/` directory.

No external runtime dependencies are required for the current static MVP.
