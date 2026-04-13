# drbretsky.com — Static HTML Theme

Magazine editorial theme: soft blue + navy + white.
Fonts: Playfair Display (headlines) + Source Serif 4 (body) + Inter (UI).

## File Structure

```
drbretsky-theme/
├── index.html                     ← Homepage
├── assets/
│   ├── css/
│   │   ├── global.css             ← Variables, reset, nav, footer, shared components
│   │   ├── home.css               ← Homepage-specific styles
│   │   └── inner.css              ← All inner page styles
│   ├── js/
│   │   └── nav.js                 ← Active nav highlighting
│   └── images/
│       └── logo.png               ← DROP LOGO HERE
└── pages/
    ├── blog.html                  ← Latest blog posts (auto from WP)
    ├── all-blogs.html             ← Archive by year
    ├── newsletters.html           ← Newsletters by year
    ├── videos.html                ← Video embeds
    ├── about.html                 ← About Dr. Bretsky + CV download
    ├── awards.html                ← Awards & recognition
    ├── contact.html               ← Contact form + info
    ├── direct-primary-care.html   ← Expertise page
    ├── medical-consultation.html  ← Expertise page
    ├── epidemiology.html          ← Expertise page
    ├── cancer-detection.html      ← Expertise page
    ├── genomic-analysis.html      ← Expertise page
    ├── health-solutions.html      ← Expertise page
    └── essays/
        ├── covid.html
        ├── monkeypox.html
        └── smoking.html
```

## Phase 1 — Static HTML (current)
- Review all pages in browser
- Drop in logo: `assets/images/logo.png`
- Drop in Dr. Bretsky photo when received
- Fill in real content on expertise pages

## Phase 2 — WordPress Conversion
Each HTML file maps to a PHP template:
- `index.html` → `front-page.php`
- `pages/blog.html` → `archive.php` (WP auto-populates posts)
- `pages/[expertise].html` → `page-[slug].php`
- Single post template → `single.php`
- `pages/newsletters.html` → `page-newsletters.php`
- Navigation → `header.php` (wp_nav_menu)
- Footer → `footer.php`
- CSS/JS → enqueued in `functions.php`

## Phase 3 — SiteGround Deploy
1. Zip the WordPress theme folder
2. WordPress Admin → Appearance → Themes → Upload
3. Activate
4. Set front page: Settings → Reading → Static page → Homepage

## Colors
- `--bg: #edf2f8` — page background
- `--navy: #0c1d3a` — primary dark
- `--blue: #2563eb` — accent
- `--white: #ffffff` — card surfaces
- `--rule: #cad5e8` — borders

## Pending Assets (from client)
- [ ] Logo file → `assets/images/logo.png`
- [ ] New photo of Dr. Bretsky
- [ ] Updated CV/resume PDF
- [ ] New video links for Videos page
