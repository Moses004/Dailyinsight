# Dailyinsight

Dailyinsight is a modern publishing website for a live-feed blog. It is currently built as a dependency-free static site generator so you can publish content quickly, deploy reliably on Vercel, and later add a CMS, database, newsletter provider, or AI-assisted drafting workflow without replacing the public site.

## What is included

- A polished homepage with featured and latest posts.
- Individual article pages generated from Markdown files.
- Starter content for news, publishing guidance, and newsroom strategy.
- Category counts and newsletter signup UI.
- A lightweight build pipeline that outputs deployable files to `dist/`.
- A local preview server for development.
- Vercel configuration for static deployment.

## Publish a new post

Create a Markdown file in `content/posts` with front matter like this:

```md
---
title: My New Story
date: 2026-07-12
category: News
author: Dailyinsight Editorial
excerpt: A short summary of the article.
featured: false
tags: news, updates
---

Write the article body here.
```

Then rebuild the site:

```bash
npm run build
```

The generated HTML is written to `dist/`.

## Local development

```bash
npm run dev
```

The preview server builds the site and runs at `http://localhost:5173` by default.

## Vercel deployment

Vercel reads `vercel.json` and will:

1. install with `npm install --ignore-scripts`,
2. run `npm run build`, and
3. deploy the generated `dist/` directory.

No external runtime dependencies are required for the current static blog MVP.
