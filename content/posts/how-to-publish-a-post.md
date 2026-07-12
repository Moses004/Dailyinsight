---
title: How to Publish a Post
date: 2026-07-12
category: Technology
author: Dailyinsight Editorial
excerpt: Add a Markdown file to the posts folder, fill in the front matter, and rebuild the site.
featured: false
tags: publishing, guide, markdown
---

Publishing on Dailyinsight starts with a Markdown file in `content/posts`.

## Required front matter

Add metadata at the top of the file between `---` markers. Include a title, date, category, author, excerpt, and tags.

## Recommended workflow

1. Create a new Markdown file.
2. Write the post using headings, paragraphs, lists, and links.
3. Run `npm run build`.
4. Deploy the generated site to Vercel.

This keeps publishing simple while giving the site a clean structure that can grow over time.
