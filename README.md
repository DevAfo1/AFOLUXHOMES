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
from the supplied LlamaCoder project. Property submissions, reviews, and admin-access requests
are implemented as browser-local interactions and saved in that browser's `localStorage`.
They are not sent to Afoluxhomes, shared with other visitors, or backed up. Admin access is a
request form only; it does not create an authenticated account. A server/API and authentication
provider are required for shared listings, public reviews, notifications, or real admin accounts.
Uploaded property images and video are saved in browser IndexedDB storage for the current
device and browser; they are not uploaded to a server.

## Deployment

The repository contains a static Vite app. It can be hosted on any static-site provider that
builds with `npm run build` and publishes `dist/`. No hosting provider or deployment credentials
are configured in this repository.
