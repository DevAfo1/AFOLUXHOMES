# AFOLUXHOMES

Ibadan · Oyo State · Nigeria — verified listings, local agents, and real-estate services.

## Run locally

```sh
npm install
npm run dev
```

Create and verify the production bundle with:

```sh
npm run build
npm run preview
```

## App functionality and storage

The homepage, responsive navigation, property search, featured listings, and motion effects are
from the supplied LlamaCoder project. Property submissions and reviews are stored in that browser's
`localStorage`; they are not sent to Afoluxhomes, shared with other visitors, or backed up.
Uploaded property images and video are saved in browser IndexedDB storage for the current
device and browser; they are not uploaded to a server.

## Authentication setup

Copy `.env.example` to `.env.local` for local configuration. Enable email and phone sign-up in
Supabase Auth, configure SMS delivery, and enable Google and Facebook providers with their OAuth
credentials. Add the deployed site URL to Supabase's allowed redirect URLs.

The Vercel API verifies Supabase sessions and saves confirmed user profiles in Neon. Run
`db/schema.sql` against the Neon database, then set `DATABASE_URL`, `SUPABASE_URL`, and
`SUPABASE_ANON_KEY` as server-side environment variables in Vercel. Set
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for the frontend. `DATABASE_URL` must never be
prefixed with `VITE_` or exposed to the browser. The Supabase anon key is intended for browser use;
never expose a Supabase service-role key. Passkeys are not implemented because this app is not
configured with a passkey authentication service.

## Deployment

The repository contains a static Vite app. It can be hosted on any static-site provider that
builds with `npm run build` and publishes `dist/`. No hosting provider or deployment credentials
are configured in this repository.

Production URL: https://afoluxhomes.vercel.app
