# Western Marine Pte Ltd — Concept Website

A concept website for **Western Marine Pte Ltd**, Suva, Fiji — "Fiji's One-Stop Shop for Marine Supplies — Since 2003" (177 Foster Road, Walu Bay, Suva).

This is a **concept redesign** created to demonstrate what a modern website for the company could look like. It is not the company's official website (the official site is [wm2003.com](https://www.wm2003.com)).

## What's inside

- `index.html` — the page: hero, about, five product categories, workshop services, FAQs and an email enquiry form
- `js/explore.js` — homepage carousel and interactive boat
- `css/styles.css` — layout, type and motion, with shared foundations in `css/base.css` and `css/tokens.css`
- `js/main.js` — menu, catalogue filter, enquiry form, and scroll behaviour
- `assets/` — optimized photographs, a grain texture, and the favicon

## Viewing it

Open `index.html` in any browser, or enable **GitHub Pages** for this repository (Settings → Pages → deploy from the branch) to get a shareable live link. There is no build step.

## Interactive catalogue

The opening banner scrubs through 192 silent frames from the supplied Google Flow clip (1280 × 720, 24 fps). `js/voyage.js` controls the sticky scroll range, directional frame cache, responsive camera framing and three clickable points. Reduced motion and data saver use a still frame. The original MP4 stays outside the site.

To reproduce the frame sequence in an empty `assets/voyage` directory, run:

```sh
ffmpeg -i Boat_traveling_on_ocean_water_2389891f.mp4 -an -c:v libwebp -quality 72 -compression_level 3 -start_number 0 assets/voyage/%03d.webp
```

Explore in 3D loads a local copy of Three.js on demand. Drag the model or focus it and use the arrow keys. Zoom with the mouse wheel, pinch, +/− buttons or keys. Use the rotation toggle for a slow orbit, and Reset view or Home to return to the hull. Hull, Paint and Parts link to matching product filters. These links remain available when WebGL is unavailable. The form opens a draft in the visitor’s email app.

## Content and assets

The [July 2025 company profile](https://web.archive.org/web/20250710053354/https://wm2003.com/) and [contact page](https://web.archive.org/web/20250710070254/http://wm2003.com/contact-us/) document core supplies, workshop services and contact details. The [APCO dealer locator](https://www.apcocoatings.com/make-your-plan/locate-a-dealer) lists Western Marine at 177 Foster Road. The [Suva Facebook page](https://www.facebook.com/p/Western-Marine-Suva-100086116125529/) supplied indexed fiberglass details. [Cybo](https://www.cybo.com/FJ-biz/western-marine-limited) supports hardware and hydraulic repairs. [Volza](https://www.volza.com/company-profile/western-marine-pte-limited-61034652/import/) documents a hydraulic oil shipment.

These sources do not establish live inventory or workshop availability. Confirm hours, personnel, contacts and current service scope before public launch.

The boat footage is AI-generated and the 3D model is illustrative. Other photographs are from [Pexels](https://www.pexels.com/license/). Local Manrope, Source Serif 4, Lucide and Three.js licenses are in assets/.
