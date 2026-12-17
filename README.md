# VELOCITY — Athletic E-Commerce Demo

An original, Nike-inspired athletic e-commerce front end built for learning.
All code, copy, names and artwork are original — no assets or source were copied from any existing website.

## Tech
- Plain HTML5, CSS3, JavaScript (no build step)
- Google Fonts: Anton (display) + Archivo (body)
- Cart stored in localStorage (browser only — no backend)

## Pages
- `index.html` — hero carousel, featured grid, spotlight products, membership band
- `shop.html` — product grid with category filter (`?cat=men|women|kids|new|sale`), search (`?q=`), sorting
- `product.html?id=N` — product detail with size picker and add-to-bag
- `cart.html` — bag with quantity editing, totals, simulated checkout
- `help.html` — support landing

## Run
Open `index.html` in a browser (or use the CodeAIBC preview). No install steps needed.

## Notes
- Data in `js/data.js` is clearly labelled demo data.
- Cart lives only in the current browser's localStorage.