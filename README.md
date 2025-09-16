# Toyo Toys

A modern, responsive single-page website for kids' toys with categories, product grid, cart, wishlist, feedback, FAQ, and contact.

## Files
- `index.html` – Main page markup
- `styles.css` – Styling with modern gradients, animations, and responsive layout
- `app.js` – Interactivity (rendering, filters, cart, wishlist, feedback, FAQ, contact)

## Features
- Category chips with filtering
- Search, age filter, and sorting (popular, price asc/desc)
- Add to Cart, quantity adjust, remove, total price
- Wishlist (Saved) with quick add-to-cart and remove
- Local persistence via `localStorage`
- Feedback form with rating and list rendering
- FAQ section using native accordion (`<details>`) 
- Contact form with basic validation and inline status
- Smooth reveal-on-scroll animations and floating hero cards

## How to Run
1. Open `index.html` in your browser.
2. Browse categories, use filters, and add items to cart or wishlist.
3. Submit feedback and contact messages to see UI responses.

No backend is required; everything runs locally.

## Customize
- Products are defined in `app.js` under `PRODUCTS`.
- Categories are defined in `app.js` under `CATEGORIES`.
- Colors and theme tokens are in `styles.css :root`.

## Notes
- Currency displayed as PKR (₨) formatting with `toLocaleString('en-PK')`.
- Language defaults to Urdu with RTL layout for better local experience.
