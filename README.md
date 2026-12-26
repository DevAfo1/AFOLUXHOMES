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

Copy `.env.example` to `.env.local` and set the Supabase project URL and anon key. Enable email
and phone sign-up in Supabase Auth, configure SMS delivery, and enable Google and Facebook
providers with their OAuth credentials. Add the deployed site URL to Supabase's allowed redirect
URLs. Set the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables in the
deployment project. The anon key is intended for browser use; never expose a Supabase service-role
key. Passkeys are not implemented because Supabase Auth in this app is not configured with a
passkey service.

## Deployment

The repository contains a static Vite app. It can be hosted on any static-site provider that
builds with `npm run build` and publishes `dist/`. No hosting provider or deployment credentials
are configured in this repository.
