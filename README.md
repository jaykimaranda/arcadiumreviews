# Arcadium Reviews · Landing v2 (trust)

Static landing page converted from the Paper design **"Arcadium Landing v2 (trust)"** (file *Arcadium Reviews*).
Plain HTML + CSS + vanilla JS, with [GSAP 3](https://gsap.com) + ScrollTrigger (self-hosted in `assets/vendor`). No build step, so it stays easy to revise.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .        # or: python -m http.server 8000
```

## Structure

```
index.html            All sections, semantic markup, inline SVG sprite
assets/css/styles.css @font-face, design tokens (:root), components, responsive rules per section
assets/js/main.js     Mobile menu, FAQ accordion, nav state + all GSAP motion
assets/img/           Photos from Paper as responsive WebP sizes (name-WIDTH.webp)
assets/fonts/         Inter, Inter Tight, Newsreader (latin, variable, trimmed weight ranges)
assets/vendor/        gsap.min.js, ScrollTrigger.min.js (3.12.5)
wrangler.jsonc        Cloudflare Workers static-assets config (hosting)
_headers              Cache and security headers (Cloudflare)
.assetsignore         Repo files Cloudflare should not serve
vercel.json           Same headers for Vercel (legacy host)
```

## Performance

Lighthouse (local, compressed like Vercel serves it): **mobile 97 · desktop 100** performance, 100 accessibility, best practices and SEO. CLS 0.

- No third-party requests: fonts and GSAP are self-hosted; the two fonts above the fold are preloaded.
- Every photo has `srcset`/`sizes` (420 to 2560px variants); the hero image is preloaded with `fetchpriority="high"`, the rest lazy-load.
- The hero photo is painted on first frame (it's the LCP element); scroll-triggered setup is deferred to idle time.
- Under 900px: no scrubbed parallax, no idle float loops, no backdrop blur.

## Responsive

Built against the 1440px artboard, with breakpoints at **1100px** (small laptop), **900px** (tablet), **640px** (phone) and **960px** for the nav.
The hero composition scales proportionally from the 1280×560 artboard (container query units) and switches to a phone layout under 640px.

## Motion

- Intro timeline: announcement bar, nav, word-by-word headline, hero photo clip reveal, shapes and review cards.
- Header hides on scroll down and returns on scroll up; the nav highlight slides to the section in view.
- Sections stagger in on scroll; icons pop, photos reveal with a clip + zoom and get light parallax.
- Safeguard flow draws step by step, the price counts up, final-CTA squares pop in, footer wordmark rises letter by letter.
- `prefers-reduced-motion: reduce` turns all of it off. If GSAP can't load, every element is shown immediately.

## Booking

Every "Book a call" button opens the Calendly page https://calendly.com/arandamediaph/arcadium-reviews in a new tab.

## Still to confirm (shown in amber on the page, as in the design)

- Setup fee and multi-profile pricing
- Review turnaround time
- FAQ answers 02–07 were written from the page copy; the design only had answer 01.
