# Dailyinsight

Dailyinsight is a modern static blogging website for publishing content. The recommended foundation is a dependency-free static site generator because it is fast, simple, inexpensive to deploy, and reliable on Vercel. You can later connect a CMS, database, newsletter provider, or AI drafting workflow without throwing away the public site.

## What is included

- A polished homepage with featured and latest posts.
- Individual article pages generated from Markdown files.
- Category counts and newsletter UI.
- A build pipeline that outputs deployable files to `dist/`.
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

Then run:

```bash
npm run build
```

## Local preview

```bash
npm run dev
```

Open `http://localhost:5173`.

## Deploy on Vercel

Vercel reads `vercel.json`, runs `npm run build`, and deploys the generated `dist/` directory.
