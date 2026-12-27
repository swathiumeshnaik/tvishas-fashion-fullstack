# Tvisha's Fashion — React JS (Vite)

Handmade crochet shop website for @tvishas.fashion, rebuilt in React from the Muse HTML export.
Sections: Home, Shop (270 designs: Noolu wearables for adults 79, Chiguru kids wear 27, Chinni amigurumi dolls 9, Sanchi bags 4, Gruha blankets, lippan art, mandala, paintings, punch needle art & home decor 41, Seregu saree kucchu 6 (custom on your saree or ready-made), Chini mini keychains, hair clips, scrunchies & pouches 18, Reshme silk thread jewellery 86), How to order, About (the brand is handled by Swathi), Custom Order & Reviews. Chiguru is a top-level collection with its own tile, nav link, filter chip and footer link; Noolu is adults only. Latest additions: Gold & Black Stone Saree Kucchu, Maroon & Pink Tassel Saree Kucchu and Maroon & Gold Crochet Saree Kucchu (Seregu), S Flower Keychain, Teal Scrunchies and Flower Pouch (Chini mini), Amelia Sweater — Kids (Chiguru, age sizes up to 14 years), Caterpillar Amigurumi (Chinni) and Punch Needle Hearts Hoop Art (Gruha).
Buy Now buttons open WhatsApp +91 821 753 2531 with the item and size (kids: age up to 14 years; adults: S–3XL; Seregu kucchu: custom on your saree — you give your saree — or ready-made to buy). Every product also has Order by email (tvishasfashion@gmail.com) and SMS / iMessage (+91 821 753 2531, for iPhone / no-WhatsApp customers) with the same prefilled message; footer and Custom Order section carry the same three options. Customer-focused home: no top announcement banner, short hero (sizes S–3XL, kids up to 14 years, **Shipping available in India**, **Corporate orders will be taken** (hero, Custom Order section and footer)), all collections listed once, simple 3-step ordering.

Collection taglines: Chinni (amigurumi dolls) “A little friend, handmade to hug.” · Noolu (wearables) “Thread of radiance.” · Chiguru (kids wear) “Little sprouts, handmade to grow.” ·
Sanchi (bags) “Carry handmade, carry your story.” · Chini mini “Small things, big smiles.” ·
Reshme (silk thread jewellery) “Silk thread, festive shine.” · Seregu (saree kucchu) “Your saree, finished with grace.” ·
Gruha (blankets, lippan art, mandala & paintings) “Handmade warmth for your home.”
Category names are shown without “by tvishas”.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build   # output in dist/
```

## Deploy free on Vercel
1. Create a free account at vercel.com (sign in with GitHub/Google/email).
2. Easiest: push this folder to a GitHub repo, then in Vercel choose **Add New → Project**, import the repo.
   Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
3. Click **Deploy**. You get a link like `tvishas-fashion.vercel.app`.
4. Optional: Project → Settings → Domains to add your own domain later.

## Deploy free on Netlify
1. Create a free account at netlify.com.
2. Option A (drag & drop, easiest): go to app.netlify.com/drop and drag in
   `tvishas-fashion-netlify.zip` (production build, `index.html` at zip root),
   or run `npm install && npm run build` and drag the `dist` folder.
3. Option B (Git): push to GitHub, **Add new site → Import an existing project**, build command
   `npm run build`, publish directory `dist`.
4. You get a link like `tvishas-fashion.netlify.app`. Rename it in Site settings, or add a custom domain.

## Reviews & testimonials
- The review form (home page + `#/reviews`) collects name, product, star rating and review,
  then opens WhatsApp to +91 821 753 2531 for Tvisha's to approve. Nothing is published automatically.
- Approved reviews live in `src/data/testimonials.js` (currently empty — no invented reviews).
  Add a customer's exact approved words there and they appear on home and the Reviews page.

## Editing products
- Product data: `src/data/products.json` (title, category, size shown, Instagram link, image paths; product list is images only).
- Photos: `public/assets/ig/`, Chini mini: `public/assets/chini/`, Chiguru: `public/assets/chiguru/`,
  Chinni: `public/assets/chinni/`, Seregu: `public/assets/seregu/`, Gruha art: `public/assets/gruha-art/`, hero/about images: `public/assets/static/`.
- Page copy: `src/data/staticHtml.json` (original page text). Logic: `src/lib/shop.js`,
  components in `src/components/`, pages in `src/pages/Pages.jsx`.
- WhatsApp number is in `src/lib/shop.js` (`WA` constant) and in header/footer copy.

Note: routing uses hash links (`#/shop` etc.), so no server rewrites are needed on either host.

## Logo & colours
- Logo: Instagram @tvishas.fashion profile picture, saved at `public/assets/logo.jpg`
  (header, footer, `public/favicon.png`, `public/apple-touch-icon.png`).
- Mobile browser tab: viewport + `viewport-fit=cover`, light/dark `theme-color`,
  `public/manifest.webmanifest` (standalone, 192/512 + maskable icons), iOS
  home-screen meta, safe-area padding, no iOS input zoom.
- Palette from logo: near-black #121110, gold #BFA45D (accent #A8842C), ivory #FFFDF8 / #F7F0DF.

- WhatsApp in-app browser: internal navigation is handled in-app (click interception + state routing, not hashchange alone), so menu taps work when the site link is opened inside WhatsApp.
- Order links on Netlify (normal website, no sandbox): Buy Now is a standard `https://wa.me/918217532531?text=…` link with `target="_blank"`; Instagram also opens in a new tab. Call (`tel:+918217532531`, footer Contact), Email (`mailto:tvishasfashion@gmail.com`) and SMS/iMessage (`sms:+918217532531?&body=…`) are direct anchors with no target/interception.
- Deploy-ready zip: `tvishas-fashion-netlify.zip` contains the production `dist/` contents at the zip root (`index.html` at top level) — upload/drag that zip (or its unzipped contents) to Netlify Drop. Source zip: `tvishas-fashion-react.zip` (no `node_modules`/`dist`).

## Admin, stock & order tracker (`#/admin`)
- Open `http://localhost:5173/#/admin` locally, or `https://tvishasfashion.netlify.app/#/admin` after deploy. Not linked in public nav. **No password yet** — anyone with link can open it; data is only in that browser, so they cannot see/change your data, but add real login before shared backend.
- Add/edit/delete products manually (image URL or upload, name, collection, size, price, quantity available, stock status), live card preview before save. Saved products merge into shop list on same browser.
- Database: browser `localStorage` key `tvishas_admin_v1`, seeded from `src/data/products.json` (270 designs). Export/import JSON in admin for backup/move. Uploaded images stored as data URLs — keep them small.
- Order tracker: add/edit orders, status Enquiry→Delivered, total/advance/balance, mark balance paid. Confirming an order decrements matching product quantity once.
- Email orders: admin → Email order import → paste confirmed order email text; parsed and added as Confirmed.
- **Automatic email → tracker (not live yet):** a static site cannot read Gmail. To make orders from tvishasfashion@gmail.com add themselves: (1) create free Supabase/Firebase project for shared products/orders database + login, (2) Gmail filter forwards order emails to an email-to-webhook service (e.g. Make/Zapier/Cloudflare Email Worker) or Gmail API watch via Google Cloud, (3) webhook POSTs parsed order to a serverless function (Netlify Function) that inserts into database and decrements stock, (4) admin/shop read from database instead of localStorage. Needs Tvisha's Google/Supabase account approval and credentials via secure setup — never paste passwords in code/chat.

## Full project: React + Node.js backend (Express + SQLite)

Backend uses Node's built-in SQLite (`node:sqlite`, Node 22+; no native build).
Database file: `server/data/tvishas.db` (auto-created, seeded with 270 products).

### Run locally (full-fledged)
```bash
npm install
cp .env.example .env   # set ADMIN_PASSWORD
npm run dev            # frontend http://localhost:5173  +  API http://localhost:4000
```
Open shop `http://localhost:5173`, admin `http://localhost:5173/#/admin`.
Production single server: `npm run build && npm start` → http://localhost:4000 (serves site + API).

### API
- `GET /api/health`, `GET /api/products` (public)
- `POST/PUT/DELETE /api/products[/:id]` (admin password header `x-admin-password`)
- `GET/POST/PUT/DELETE /api/orders[/:id]` (admin; balance computed; confirming decrements stock once)
- `POST /api/email-order` — email webhook. Header `x-webhook-secret`. Body `{subject,text}` or order fields.
  Point Gmail forwarding (Make/Zapier/Cloudflare Email Worker/Gmail API) for
  tvishasfashion@gmail.com at this URL; confirmed orders auto-enter the tracker.

### Deploy + custom domain (not done yet — your approval + domain purchase needed)
Option A (easiest): Netlify frontend + Render/Railway backend.
1. Backend on Render/Railway: start `npm start`, env `ADMIN_PASSWORD`, `EMAIL_WEBHOOK_SECRET`,
   `CORS_ORIGIN=https://yourdomain.com`. Note: free tiers may wipe SQLite — use persistent
   disk/volume, or move to Postgres before real orders.
2. Frontend on Netlify: build `npm run build`, publish `dist`, env `VITE_API_URL=https://api.yourdomain.com`.
3. Custom domain DNS: buy domain (e.g. tvishasfashion.com) → Netlify Domain settings add domain →
   at registrar add Netlify DNS / CNAME `www` + A/ALIAS apex as Netlify shows; add `api` CNAME to Render/Railway host. HTTPS auto.
Option B (one server): VPS (Hetzner/DigitalOcean) → `npm run build && npm start` behind Nginx/Caddy
reverse proxy, domain A record → server IP, Caddy auto-HTTPS. SQLite file persists on disk; back it up.

## Login & user data (Node project)
- Users saved in SQLite `users` table; passwords scrypt-hashed, never plain.
- Register `#/register`, login `#/login`, profile + my orders `#/profile`.
- Roles: `customer` (own profile/orders) and `admin` (products, stock, all orders, users list).
- Admin account is seeded from `.env` `ADMIN_EMAIL` + `ADMIN_PASSWORD` on first start. Set a strong `JWT_SECRET` too.
- API: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `GET /api/my/orders`, `GET /api/users` (admin).
- Orders created while logged in are linked via `orders.user_id`; admin can link by customer email.
