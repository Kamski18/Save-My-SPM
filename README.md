# Save My SPM — Repo Overview

This repository contains the source code for **Save My SPM**, a free, open-source SPM revision notes website.

👉 **The actual app lives in [`/frontend`](./frontend).** That folder is what you push to GitHub and deploy on Vercel.

The `/backend` folder is a tiny stub used only by the Emergent dev container — you can ignore it (or delete it) when you publish the project to your own GitHub.

📖 **Full documentation, hosting guide, and instructions for adding subjects/chapters:**
👉 [`frontend/README.md`](./frontend/README.md)

## TL;DR

```bash
cd frontend
yarn install
yarn dev      # http://localhost:3000
yarn build    # production build → /frontend/dist
```

Deploy `/frontend` to Vercel:
1. Push `/frontend` (or this repo) to GitHub.
2. Vercel → Import Project → Build Command `yarn build` → Output `dist`.
3. Done.

To add notes: edit `frontend/src/content/sejarah.json`. To add a subject: create `frontend/src/content/<slug>.json` and register it in `frontend/src/lib/content.js`. See [`frontend/README.md`](./frontend/README.md) for full details.
