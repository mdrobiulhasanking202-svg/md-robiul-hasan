# Md Robiul Hasan — Personal Portfolio & Digital Hub

A static, multi-page personal site: portfolio, travel journal with an interactive map,
life timeline, education, skills, projects, certificates, social work, photo gallery,
blog, printable CV, world clock and contact form — plus a private content editor.

No build step, no framework, no database required. Upload the folder and it runs.

---

## What's inside

```
index.html            Home: hero, about, skills, projects, timeline, education,
                      achievements, social work, gallery, journal teaser, clock, contact
travel.html           Interactive world map (MapLibre) with markers + detail panel
blog.html             Journal index with search and category filters
post.html             Single article page (opened as post.html?slug=...)
cv.html               CV page + "Download CV (PDF)" (uses the browser's Save as PDF)
admin.html            Private content editor (passphrase gate, local browser storage)
assets/css/style.css  Design system: dark navy, electric blue/cyan, glass cards, light theme
assets/js/data.js     All content defaults + the editor's field schema
assets/js/app.js      Theme switch, nav, scroll reveals, typing effect, clock, contact form
assets/js/pages.js    Renders the home sections
assets/js/travel.js   Map, markers, detail panel, travel statistics
assets/js/blog.js     Article list and article rendering
assets/js/cv.js       CV rendering
assets/js/admin.js    Dashboard logic
assets/data.json      Published content (replace with your export)
```

Everything in `[square brackets]` is a placeholder waiting for your real information.
Nothing about your life, travel dates, achievements or employers has been invented.

---

## Editing your content

Two ways — use whichever you prefer.

**1. The admin dashboard (easiest)**

1. Open `admin.html` (locally or on your deployed site).
2. First time, it asks you to create a passphrase (at least 8 characters). It is stored
   as a hash in that browser, never in the code.
3. Edit any section: profile, about, contact links, travel, timeline, education, skills,
   projects, achievements, social work, gallery, posts, settings.
4. Click **Export site-data.json**.
5. Replace `assets/data.json` with the exported file.
6. Re-upload / redeploy the site. Visitors now see your content.

The editor keeps a copy in your browser so you can keep working between visits. If you
clear your browser data, re-import the exported JSON.

**2. Edit the files directly**

Content lives in `assets/js/data.js` (the `DEFAULTS` object) and, once published,
`assets/data.json`. Any JSON in `assets/data.json` overrides the defaults, so you can
fill it in with only the fields you want to change.

Similarly, images can either be URLs or files you add yourself (for example
`assets/img/moscow.jpg`) referenced as `"assets/img/moscow.jpg"`.

---

## Free deployment

You need HTTPS hosting. Any of these free tiers work with the same folder:

### Netlify Drop (fastest, no account setup needed to try)
1. Go to `app.netlify.com/drop`.
2. Drag the whole folder (with `index.html` at the top level) onto the page.
3. Done — you get a public HTTPS URL. Create a free account to keep the site permanently.

### GitHub Pages
1. Create a repository and upload the folder contents.
2. Repository → Settings → Pages → Branch: `main`, folder: `/ (root)` → Save.
3. The site appears at `https://<username>.github.io/<repo>/`.

### Cloudflare Pages / Vercel
- Cloudflare Pages: create a project, connect the repo, build command empty,
  output directory `/`.
- Vercel: import the repo, framework preset **Other**, build command empty,
  output directory `.`.

All three are free for personal sites and give you HTTPS automatically.

### About the admin page on a public site
`admin.html` is a convenience editor with a passphrase gate stored in the visitor's
browser. It is **not** real server authentication: anyone technical could read the JS.
The public site never contains your login credentials, and the content visitors see comes
from `assets/data.json`, which only changes when you upload a new one. If you later want
true login, protected API routes and a real database (Supabase), that needs a backend —
say so and it can be upgraded to Next.js + Supabase.

---

## The travel map

The map uses MapLibre GL JS with a free keyless style
(`https://demotiles.maplibre.org/style.json`). It works offline-free with no API key.
For richer map tiles, put a style URL from MapTiler/Protomaps (free tiers exist) into
`settings.mapStyle` in the admin dashboard or `data.js`.

Initial locations are Moscow and Khanty-Mansiysk, as requested, with empty dates,
memories and photos for you to fill in. Marker coordinates: Moscow `55.7558, 37.6173`,
Khanty-Mansiysk `61.0042, 69.0019`.

Add more cities in the dashboard with their latitude/longitude
(right-click a spot on Google Maps → copy the two numbers).

---

## Contact form

The form validates name, email and message and includes a hidden spam trap.
It needs a destination:

- **Free option:** create a form at `formspree.io`, copy your endpoint
  (`https://formspree.io/f/xxxxxxx`) into **Admin → Website settings → Contact form endpoint**.
- **No service:** leave the endpoint empty and put your email in
  **Contact links → Email**. The form then opens the visitor's mail app with the
  message pre-filled.

---

## Accessibility, SEO and performance notes

- Semantic landmarks, skip-friendly headings, labelled form fields, focus styles,
  `aria-expanded` on the mobile menu, and reduced-motion support.
- Per-page `<title>` and description; add your real URL to `settings.siteUrl` and
  Open Graph tags if you want rich link previews.
- No fonts or JS beyond a CDN map library and the Google font; images are lazy-loaded.
- Theme choice is remembered per visitor; system preference is respected on first visit.

---

## Housekeeping

- Replace the placeholder favicon-less setup by adding `assets/img/favicon.ico` and a
  `<link rel="icon" ...>` tag to each page if you want a custom icon.
- Keep a backup of `assets/data.json` — it is your whole site's content.
