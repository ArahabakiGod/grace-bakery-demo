# Grace Bakery — static demo

I developed the frontend for **Grace Bakery** as an AIT course project and used an AI assistant to prepare this demo.

Bilingual (DE/RU) e-commerce SPA for a made-to-order bakery: catalogue with filters, product configuration (size, filling, add-ons), guest cart that can be merged into the account cart on sign-in, checkout with delivery date, and an admin area (catalogue entities, orders, closed dates).

This was a **course project at AIT** (React frontend; the Java/Spring Boot API it talks to is not part of this repository). This repository contains the frontend plus a **demo mode**: with `REACT_APP_DEMO=true` the REST API is replaced by an in-memory mock (`src/demo/`). All products, orders, names and phone numbers in the demo are **fictional**, and changes are not saved. A yellow strip lets you switch between Guest, Customer and Admin.

With the flag off the app behaves as the original and expects the API on `/api` (see `src/setupProxy.js`, port 8100).

**Live demo:** https://arahabakigod.github.io/demos/grace-bakery/index.html

## Stack
React 18 (Create React App), MUI 6, Tailwind CSS 3, React Router 6 (`HashRouter`), i18next, Formik + Yup, Axios.

## Build the demo
```bash
npm ci
# PowerShell: $env:REACT_APP_DEMO="true"; $env:PUBLIC_URL="."; npx react-scripts build
REACT_APP_DEMO=true PUBLIC_URL=. GENERATE_SOURCEMAP=false CI=false npx react-scripts build
```
`PUBLIC_URL=.` makes the build relocatable, so it works from a sub-folder such as `/demos/grace-bakery/` on any static host (hash routing, no server rewrites needed). Run locally with `REACT_APP_DEMO=true npm start`.

## Notes
- Illustrations in `public/demo-img/` are generated vector drawings (`scripts/gen-demo-images.js`), no third-party images.
- The admin UI is Russian only; the customer UI is DE/RU.
- Student work, kept in its original look on purpose; the focus of this repo is the demo mode and working flows, not visual polish.
