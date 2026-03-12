# DriveSmart Rentals

## Project info

DriveSmart Rentals is a Vite + React + TypeScript app with Tailwind CSS and shadcn-ui.

## Run locally

```sh
# Install dependencies
npm i

# Start the dev server
npm run dev
```

## Database (Cloudflare D1)

This app now uses a Cloudflare Worker API with D1. The Worker lives in [server/](server/).

### One-time setup

1. Install Wrangler: `npm i -g wrangler`
2. Login: `wrangler login`
3. Create the D1 database: `wrangler d1 create drivesmart_rentals_v2`
4. Update the `database_id` in [server/wrangler.toml](server/wrangler.toml)

### Migrations and seed data

```sh
# Apply schema
npm run server:migrate

# Seed with current demo data
npm run server:seed
```

### Run the API locally

```sh
npm run server:dev
```

### Configure the frontend API base URL

Create a `.env` file in the repo root:

```sh
VITE_API_BASE_URL=http://localhost:8787
```

## Build

```sh
npm run build
```

## Preview production build

```sh
npm run preview
```
