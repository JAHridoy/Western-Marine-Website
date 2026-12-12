# Western Marine Pte Ltd

The website for **Western Marine Pte Ltd**, 177 Foster Road, Walu Bay, Suva — Fiji's one-stop shop for marine supplies since 2003.

The page is written as the company's site. This README is for the people maintaining the repository.

## What's inside

- `index.html` — hero, about, filterable product catalogue, services, who we serve, FAQ, and the enquiry form
- `css/styles.css` — layout and motion
- `js/main.js` — menu, catalogue filter, enquiry form, and scroll behaviour
- `assets/` — photographs, grain texture, and favicon

## Viewing it

Open `index.html` in a browser, or use GitHub Pages. There is no build step. Smooth scrolling uses [Lenis](https://github.com/darkroomengineering/lenis) from a CDN and falls back to normal scrolling if that script does not load.

The enquiry form opens the visitor's email app, addressed to sales@wm2003.com. It does not send mail by itself.

## Photographs

The photographs on the page are freely licensed stock from [Pexels](https://www.pexels.com/license/) (no attribution required). They show working harbours, fishing gear, paint, rope, and workshop equipment. They are **not** photographs of the Walu Bay store, the workshop, or the staff.

The company's own photos on wm2003.com and the Western Marine Suva Facebook page could not be copied into this repository: the official site did not serve files reliably, and Facebook photos were not taken without a clear public file we could verify. Replace the stock images with the client's own photography before treating the gallery as finished.

## What the client should supply

- Photographs of the Foster Road storefront, the shop floor, the workshop, and the products they want featured
- Confirmation of the team list and Sunday closure (taken from the published wm2003.com contact page)
- A hosted form endpoint, if enquiries should arrive without opening an email app
- The final domain, so the social preview and structured-data URLs can be updated from the current GitHub Pages address
