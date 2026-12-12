# GharSetu — Homes & Apartment Rentals

A full-stack property listing and rental platform built with **Node.js**, **Express**, **MongoDB/Mongoose**, **Passport.js**, **Cloudinary**, **Mapbox**, and **EJS**.

## Project Structure

```text
gharsetu-final/
├── server.js                  # Application entry point (DB connection & HTTP server)
├── src/
│   ├── app.js                 # Express app factory, session, Passport, routes & error handling
│   ├── config/
│   │   ├── cloudinary.js      # Cloudinary & Multer storage configuration
│   │   ├── db.js              # MongoDB connection helper
│   │   ├── env.js             # Environment configuration loader
│   │   └── passport.js        # Local, Google, and Facebook Passport strategies
│   ├── controllers/           # Route handlers (listings, reviews, users, profiles, pages)
│   ├── middleware/            # Auth guards, Multer upload, Joi & email validation
│   ├── models/                # Mongoose schemas (Listing, Review, User)
│   ├── routes/                # Express routers grouped by domain
│   ├── utils/                 # Error class, async wrapper, geocoding, regex helper
│   └── validators/            # Joi request validation schemas
├── init/
│   ├── data.js                # Sample listing dataset
│   └── seed.js                # Database seed script
├── public/                    # Static CSS, client-side JS, and icons
├── views/                     # EJS layouts, partials, and page templates
└── tests/                     # Node built-in test suite
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` and fill in your MongoDB, Cloudinary, Mapbox, and optional OAuth credentials:
   ```bash
   cp .env.example .env
   ```
3. (Optional) Seed sample listings:
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm start
   ```
   For development auto-reload:
   ```bash
   npm run dev
   ```

## Scripts

- `npm start` — Start the production server (`server.js`)
- `npm run dev` — Start the server in watch mode
- `npm run seed` — Seed sample listings into MongoDB
- `npm test` — Run tests using Node's built-in test runner
