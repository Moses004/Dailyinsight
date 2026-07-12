import { mkdir, readFile, readdir, rm, writeFile, cp } from 'node:fs/promises';
import { basename, join } from 'node:path';

const dist = 'dist';
const site = JSON.parse(await readFile('content/site.json', 'utf8'));
const postFiles = (await readdir('content/posts')).filter((file) => file.endsWith('.md'));

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function escapeHtml(value = '') {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function parsePost(file, source) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file} is missing front matter`);
  const frontMatter = Object.fromEntries(match[1].split('\n').filter(Boolean).map((line) => {
    const index = line.indexOf(':');
    return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
  }));
  const slug = frontMatter.slug || slugify(frontMatter.title || basename(file, '.md'));
  return {
    ...frontMatter,
    slug,
    featured: frontMatter.featured === 'true',
    tags: (frontMatter.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean),
    body: match[2].trim(),
  };
}

function markdownToHtml(markdown) {
  const lines = markdown.split('\n');
  const html = [];
  let listOpen = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (listOpen) { html.push('</ul>'); listOpen = false; }
      continue;
    }
    if (line.startsWith('## ')) {
      if (listOpen) { html.push('</ul>'); listOpen = false; }
      html.push(`<h2>${inline(line.slice(3))}</h2>`);
    } else if (line.startsWith('- ') || /^\d+\.\s/.test(line)) {
      if (!listOpen) { html.push('<ul>'); listOpen = true; }
      html.push(`<li>${inline(line.replace(/^(-|\d+\.)\s/, ''))}</li>`);
    } else {
      if (listOpen) { html.push('</ul>'); listOpen = false; }
      html.push(`<p>${inline(line)}</p>`);
    }
  }

  if (listOpen) html.push('</ul>');
  return html.join('\n');
}

function inline(value) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

const posts = (await Promise.all(postFiles.map(async (file) => parsePost(file, await readFile(join('content/posts', file), 'utf8')))))
  .sort((a, b) => new Date(b.date) - new Date(a.date));
const featured = posts.find((post) => post.featured) || posts[0];
const regularPosts = posts.filter((post) => post.slug !== featured.slug);
const categoryCounts = site.categories.map((category) => [category, posts.filter((post) => post.category === category).length]);

function shell({ title, description, body }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="${escapeHtml(description)}" />
    <title>${escapeHtml(title)}</title>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <nav class="navbar" aria-label="Primary navigation">
        <a class="logo" href="/"><span class="logo-mark">D</span><span>${site.name}</span></a>
        <div class="nav-links"><a href="/">Home</a><a href="/#latest">Latest</a><a href="/#categories">Categories</a></div>
        <a class="nav-button" href="mailto:editor@dailyinsight.local">Submit a story</a>
      </nav>
      ${body.hero || ''}
    </header>
    ${body.main}
    <footer class="site-footer"><strong>${site.name}</strong><span>${site.tagline}</span></footer>
  </body>
</html>`;
}

function postCard(post, featuredCard = false) {
  return `<article class="card post-card${featuredCard ? ' featured' : ''}">
    <span class="badge">${escapeHtml(post.category)}</span>
    <a href="/posts/${post.slug}/"><h${featuredCard ? '2' : '3'}>${escapeHtml(post.title)}</h${featuredCard ? '2' : '3'}></a>
    <p>${escapeHtml(post.excerpt)}</p>
    <div class="meta"><span>${escapeHtml(post.date)}</span><span>•</span><span>${escapeHtml(post.author)}</span></div>
    <a class="read-link" href="/posts/${post.slug}/">Read insight →</a>
  </article>`;
}

const home = shell({
  title: `${site.name} — ${site.tagline}`,
  description: site.description,
  body: {
    hero: `<section class="hero"><div><span class="kicker">✦ Modern publishing</span><h1>${site.tagline}</h1><p>${site.description}</p></div><aside class="hero-card"><strong>Recommended foundation</strong><p>Start with a fast static publishing workflow: write Markdown, build pages, deploy on Vercel, then add CMS and AI automation when the editorial model is proven.</p><ul><li>Simple post publishing</li><li>SEO-friendly static pages</li><li>No external runtime dependencies</li></ul></aside></section>`,
    main: `<main class="page">
      <section class="featured-grid">${postCard(featured, true)}<div class="card"><h2>Publishing stack</h2><p>Dailyinsight is now a real blog foundation. Add posts in <code>content/posts</code>, rebuild, and deploy.</p><a class="primary-action" href="/posts/how-to-publish-a-post/">Learn how to publish</a></div></section>
      <section class="layout" id="latest"><div><div class="section-title"><h2>Latest posts</h2><p>${posts.length} published articles</p></div><div class="post-list">${regularPosts.map((post) => postCard(post)).join('\n')}</div></div>
      <aside class="sidebar"><div class="card" id="categories"><h3>Categories</h3><div class="category-list">${categoryCounts.map(([category, count]) => `<a href="/"><span>${escapeHtml(category)}</span><span>${count}</span></a>`).join('')}</div></div><div class="card newsletter"><h3>Newsletter</h3><p>Collect subscribers now, connect the form provider later.</p><form><input type="email" placeholder="you@example.com" aria-label="Email address"><button type="submit">Join Dailyinsight</button></form></div></aside></section>
    </main>`,
  },
});

await rm(dist, { recursive: true, force: true });
await mkdir(join(dist, 'posts'), { recursive: true });
await mkdir(join(dist, 'src'), { recursive: true });
await writeFile(join(dist, 'index.html'), home);
await cp('src/styles.css', join(dist, 'src/styles.css'));

for (const post of posts) {
  await mkdir(join(dist, 'posts', post.slug), { recursive: true });
  await writeFile(join(dist, 'posts', post.slug, 'index.html'), shell({
    title: `${post.title} — ${site.name}`,
    description: post.excerpt,
    body: {
      main: `<main class="page"><article class="article-shell"><a class="read-link" href="/">← Back to all posts</a><span class="badge">${escapeHtml(post.category)}</span><h1>${escapeHtml(post.title)}</h1><div class="meta"><span>${escapeHtml(post.date)}</span><span>•</span><span>${escapeHtml(post.author)}</span></div><div class="article-content">${markdownToHtml(post.body)}</div><div class="tags">${post.tags.map((tag) => `<span>#${escapeHtml(tag)}</span>`).join('')}</div></article></main>`,
    },
  }));
}

console.log(`Built ${posts.length} posts into ${dist}/`);
