# Zanzibar Tourism Portfolio

This project is a tourism portfolio website with frontend pages, a backend API, and a SQLite database.

## Parts

- `index.html` — homepage with featured travel packages
- `about.html` — project/about page
- `contact.html` — inquiry form for contact messages
- `form.html` — booking request form
- `page.html` — static package listing page
- `style.css` — site styles
- `public/js/app.js` — client-side form handling
- `server.js` — Node.js Express backend
- `package.json` — npm dependencies and start script
- `data/tourism.db` — SQLite database file (created automatically)

## Setup

1. Open a terminal in `c:\Users\UK\OneDrive\Desktop\project1`
2. Run `npm install`
3. Run `npm start`
4. Open `http://localhost:3000` in your browser

## API routes

- `GET /api/packages` — returns travel packages
- `POST /api/inquiry` — saves a contact inquiry
- `POST /api/booking` — saves a booking request
- `GET /api/inquiries` — returns saved inquiries
- `GET /api/bookings` — returns saved bookings
