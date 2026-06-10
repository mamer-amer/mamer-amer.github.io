# Muhammad Amer — Portfolio Site

A static, dependency-free portfolio with a living-architecture animated hero, a system-design
blog, and a downloadable ATS-optimized resume. No build step. Works on any static host.

```
site/
├── index.html              ← main page (hero, about, skills, experience, projects, blog, contact)
├── post.html               ← renders any blog post via  post.html?post=<slug>
├── assets/
│   ├── css/style.css       ← design system ("Blueprint": navy grid, cyan data, amber signal)
│   └── js/
│       ├── main.js         ← hero canvas animation, reveals, counters, blog renderer
│       └── blog-data.js    ← ★ THE BLOG REGISTRY — add new posts here
└── resume/
    └── Muhammad_Amer_Resume.pdf
```

---

## Deploy (pick one — both free)

### Option A — GitHub Pages (recommended: matches the URL printed in your resume)
Your resume links to **https://mamer-amer.github.io** — this option makes that URL live.

1. On GitHub, create a new **public** repository named exactly: `mamer-amer.github.io`
2. Push the contents of this `site/` folder to it (the *contents*, so `index.html` is at repo root):
   ```bash
   cd site
   git init && git add -A && git commit -m "portfolio v1"
   git branch -M main
   git remote add origin https://github.com/mamer-amer/mamer-amer.github.io.git
   git push -u origin main
   ```
3. Repo → Settings → Pages → confirm Source = `main` branch, `/ (root)`.
4. Wait ~1–2 minutes. Site is live at **https://mamer-amer.github.io** 🎉

### Option B — Netlify Drop (fastest, zero git)
1. Go to https://app.netlify.com/drop
2. Drag the `site/` folder onto the page. Done — you get a URL instantly.
   (You can rename it to something like `muhammadamer.netlify.app` in Site settings.)
   ⚠️ If you use this option, update the Portfolio link in the resume to the Netlify URL.

Cloudflare Pages and Vercel work identically (import the folder/repo, no build command,
output directory = `/`).

---

## How to add a new blog post (2 minutes, no build step)

1. Open `assets/js/blog-data.js`
2. Copy any existing post object `{ ... },` and paste it into the `BLOG_POSTS` array
   (first = featured at top of the grid, last = bottom).
3. Edit the fields:

```js
{
  slug: "my-new-post",              // unique, becomes the URL: post.html?post=my-new-post
  title: "My New Post Title",
  date: "July 2026",
  category: "System Design",        // shown on the card
  readTime: "6 min",
  excerpt: "One or two sentences shown on the card.",
  thumb: `<svg viewBox="0 0 640 336" ...> ... </svg>`,   // card illustration (inline SVG)
  content: `
    <p>Intro paragraph…</p>
    <h2>Section heading</h2>
    <ul><li>Bullets work</li></ul>
    <pre><code>code blocks work</code></pre>
    <figure class="figure">
      <svg viewBox="0 0 720 250">…diagram…</svg>
      <figcaption>Fig. 1 — caption</figcaption>
    </figure>
  `
},
```

4. Save → commit → push. The blog grid and the post page update automatically.

Tip: ask Claude to "write a new blog post object for blog-data.js about <topic> in the same
style and SVG illustration palette as the existing ones" — it slots straight in.

## Updating the resume
Replace `resume/Muhammad_Amer_Resume.pdf` with a new file of the same name; every
"Download Resume" button on the site keeps working.
