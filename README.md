# Realm of Shadows

A dark fantasy gallery of game and animated characters.
React + Vite on the front, Express + MongoDB Atlas on the back, hosted on Vercel.

```
character-realm/
├── client/   React website (Vite)
└── server/   Express API + MongoDB (Mongoose)
```

## What it does

Visitors: gallery with filters, search and sorting, character pages with abilities and stats,
a "Keep" list saved in the browser, a "Summon a character" random button, and a lantern that follows the cursor.

Admin (`/admin`): sign in, then add, edit and delete characters.

---

## 1. MongoDB Atlas

1. Create a free **M0 cluster** at mongodb.com/atlas.
2. **Database Access**: add a user (username + password).
3. **Network Access**: add `0.0.0.0/0` so Vercel can connect.
4. **Connect, Drivers**: copy the connection string. Put your database name before the `?`, like
   `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/realm?retryWrites=true&w=majority`

If your password has special characters (`@`, `#`, `/`), URL-encode them or choose a simpler password.

## 2. Run it on your computer

Open the project folder in VS Code, then open two terminals.

**Terminal 1: server**
```bash
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```
Open `server/.env` and fill in `MONGODB_URI`, `JWT_SECRET`, `ADMIN_USERNAME` and `ADMIN_PASSWORD`. Then:
```bash
npm run seed              # loads 10 starter characters (run once)
npm run dev               # API on http://localhost:5000
```

**Terminal 2: client**
```bash
cd client
npm install
npm run dev               # site on http://localhost:5173
```

Open http://localhost:5173. The admin page is http://localhost:5173/admin.

## 3. Deploy to Vercel

Push the whole project to a GitHub repository first (`.env` files are ignored, so your secrets stay safe).

You will create **two** Vercel projects from the same repository.

### A. The server
1. Vercel dashboard, **Add New, Project**, pick your repo.
2. Set **Root Directory** to `server`.
3. Add Environment Variables:
   `MONGODB_URI`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`
   (leave `CLIENT_ORIGIN` empty for now).
4. Deploy. Open the address it gives you. You should see `{"ok":true,"name":"Realm of Shadows API"}`.

### B. The client
1. **Add New, Project**, pick the same repo again.
2. Set **Root Directory** to `client`. Framework preset: Vite.
3. Add Environment Variable `VITE_API_URL` = the server address from step A (no trailing slash).
4. Deploy.

### C. Lock the server to your site
Go back to the **server** project, Settings, Environment Variables, and add
`CLIENT_ORIGIN` = your client address (for example `https://realm-of-shadows.vercel.app`).
Then redeploy the server (Deployments, the three dots, Redeploy).

If you want to seed the live database, run `npm run seed` locally with the same `MONGODB_URI` in your `.env`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Could not reach the database" | Check `MONGODB_URI`, the Atlas password, and that Network Access has `0.0.0.0/0`. |
| Site loads but gallery is empty | Run `npm run seed` in `server`, or add characters from `/admin`. |
| Browser shows a CORS error on the live site | `CLIENT_ORIGIN` on the server must exactly match your client address, then redeploy the server. |
| Live site cannot find the API | `VITE_API_URL` is missing or has a typo. Fix it and redeploy the client (Vite reads it at build time). |
| Refreshing `/gallery` gives 404 on Vercel | Make sure `client/vercel.json` is in the repo (it is included). |
| Admin login says wrong password | Use the `ADMIN_USERNAME` and `ADMIN_PASSWORD` from the server environment. |

## Where to change things

| I want to... | Edit |
| --- | --- |
| Change colors and fonts | `client/src/index.css` (palette at the top) and the font link in `client/index.html` |
| Change the site name | `client/src/components/Navbar.jsx`, `client/src/pages/Home.jsx`, `client/index.html` |
| Add a field to characters | `server/models/Character.js`, `server/routes/characters.js` (`clean`), `client/src/pages/Admin.jsx` |
| Change starter characters | `server/data/characters.js`, then `npm run seed` |
