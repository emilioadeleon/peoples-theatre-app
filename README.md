# People's Theatre — Seat & Gate Console

A staff-only web app for the 22 Esna Park Drive auditorium (Config A: 706 seats
— 449+18 ground floor, 239 mezzanine). Authorized staff log in individually,
enter a price + purchaser name per seat, and can hover any seat on the map to
see its status. At the gate, staff type a seat number and press Enter to
check the ticket holder in — every connected device updates instantly.

> **Seat data caveat:** The seat list in `src/data/seatLayout.js` was rebuilt
> by reading the row labels and "Removed Seats" panel on the PDF plan. The
> pattern is consistent and the removals match the PDF exactly, but a few
> corner/accessible seats (the "+18" seats near rows M–Q) were approximated —
> the generated count came to 686 seats vs. the plan's 706. Before going
> live, open `src/data/seatLayout.js`, compare the `GROUND_ROWS` /
> `MEZZ_ROWS` blocks against the PDF, and adjust any row's numbers. That's
> the only place seat IDs are defined — everything else (map, database,
> check-in) follows automatically.

---

## What you need before starting (Windows)

1. **Node.js** (v18 or newer). Download the "LTS" installer from
   https://nodejs.org and run it — defaults are fine. Confirm it worked by
   opening **PowerShell** and running:
   ```powershell
   node -v
   npm -v
   ```
2. **A code editor** — VS Code (https://code.visualstudio.com) is a good
   choice if you don't already have one.
3. **A free Supabase account** — https://supabase.com → Sign up.

You do **not** need the Supabase CLI or Docker for this project — everything
is done through the Supabase website dashboard and plain `npm` commands.

---

## 1. Create the Supabase project

1. Go to https://supabase.com/dashboard → **New project**.
2. Pick an organization, name it (e.g. `peoples-theatre`), set a database
   password (save it somewhere safe), pick the region closest to you, and
   click **Create new project**. Wait ~2 minutes for it to provision.
3. Once it's ready, go to **Project Settings → API**. You'll need two values
   from this page shortly:
   - **Project URL**
   - **anon public** key
   - (and, only for the one-time seed step below) the **service_role** key

## 2. Run the database schema

1. In the Supabase dashboard, open **SQL Editor → New query**.
2. Open `supabase/schema.sql` from this project in your code editor, copy
   its entire contents, paste into the SQL Editor, and click **Run**.
3. This creates the `seats` and `staff_profiles` tables, locks them down with
   Row Level Security (only logged-in staff can read/write — there is no
   public access), and turns on Realtime for the `seats` table.

## 3. Create staff accounts

There is no public sign-up screen — you create each staff account yourself:

1. In Supabase dashboard: **Authentication → Users → Add user**.
2. Enter their email and a temporary password, click **Create user**.
3. Click the new user to open their details and copy their **User UID**.
4. Back in **SQL Editor**, run (once per staff member, editing the values):
   ```sql
   insert into staff_profiles (id, full_name, role)
   values ('paste-the-user-uid-here', 'Jane Doe', 'staff');
   ```
   Use `role` = `'admin'` for anyone who should be treated as a manager (the
   app doesn't currently split admin-only features from staff, but the
   column is there ready for that later).

Repeat for every authorized staff member. Share each person's email +
temporary password with them directly (they can change their password later
via Supabase Auth if you want to add a "change password" flow — not included
here to keep this version simple).

## 4. Configure the app

1. In this project folder, copy `.env.example` to a new file named `.env`
   (in PowerShell: `Copy-Item .env.example .env`).
2. Open `.env` in your editor and fill in:
   ```
   VITE_SUPABASE_URL=<your Project URL>
   VITE_SUPABASE_ANON_KEY=<your anon public key>
   SUPABASE_SERVICE_ROLE_KEY=<your service_role key>
   ```
   The service role key is only used once, locally, by the seeding script
   below — it is never included in the built app.

## 5. Install dependencies and seed the seat list

In PowerShell, from this project folder:
```powershell
npm install
npm run seed
```
`npm run seed` reads every seat ID from `src/data/seatLayout.js` and inserts
it into the `seats` table (all starting as "available" with no price/name).
It's safe to re-run any time you edit the seat list — it won't erase prices
or purchaser names already entered for seats that still exist.

## 6. Run it

```powershell
npm run dev
```
Open the URL it prints (usually `http://localhost:5173`) in your browser.
Sign in with a staff email/password you created in step 3.

- **To enter a ticket sale:** click any seat on the map, enter price +
  purchaser name, Save.
- **To check someone in at the gate:** type their seat number in the box at
  the top and press Enter. It's validated (no ticket sold → error; already
  checked in → warning) and updates every connected staff device immediately.
- **Hover** any seat to see its price, purchaser, and check-in time.

## 7. Deploying to the web (Vercel) so staff can use it from a URL

This puts the app at a real `https://...` URL any staff device can open —
no install, no Electron, nothing to run locally after this one-time setup.

### One-time setup

1. **Put this project on GitHub.** If you don't already have it there:
   - Go to https://github.com/new, create a repo (e.g. `peoples-theatre-app`), don't add a README/gitignore (this project already has them).
   - In PowerShell, from this project folder:
     ```powershell
     git init
     git add .
     git commit -m "Initial commit"
     git branch -M main
     git remote add origin https://github.com/YOUR-USERNAME/peoples-theatre-app.git
     git push -u origin main
     ```
   (If `git` isn't installed, get it from https://git-scm.com/download/win first.)

2. **Import the repo into Vercel.**
   - Go to https://vercel.com and sign up/log in (GitHub login is easiest).
   - Click **Add New → Project**, select your `peoples-theatre-app` repo, click **Import**.
   - Vercel auto-detects this as a Vite app — leave the build settings as-is (**Build Command**: `npm run build`, **Output Directory**: `dist`).

3. **Add the environment variables** (same two from your local `.env`, do NOT add the service role key here — that one stays local only):
   - In the import screen (or later under **Project Settings → Environment Variables**), add:
     - `VITE_SUPABASE_URL` = your Supabase project URL
     - `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key

4. Click **Deploy**. After a minute you'll get a URL like `https://peoples-theatre-app.vercel.app` — that's the app. Share it with staff; they sign in with the accounts you already created in Supabase.

### Updating it later

Any time you change the code (e.g. edit `seatLayout.js`), just commit and push:
```powershell
git add .
git commit -m "Update seat layout"
git push
```
Vercel automatically rebuilds and redeploys within about a minute — no manual redeploy step needed.

### Is this safe to expose publicly?

Yes. The anon key is meant to be public — it's how any Supabase web app talks to the database. The actual protection is the Row Level Security policies from `supabase/schema.sql`: without a matching row in `staff_profiles`, a signed-in (or anonymous) visitor can't read or write any seat data — they just see the login screen. Nothing about hosting this at a public URL changes that.

---

## Project structure

```
src/data/seatLayout.js     ← the ONE file defining every seat ID + map position
supabase/schema.sql        ← run once in Supabase SQL Editor
scripts/seedSeats.mjs      ← run once (or after editing seatLayout.js) via npm run seed
src/components/Login.jsx           ← staff sign-in
src/components/SeatMap.jsx         ← the interactive hover map
src/components/SeatEditorPanel.jsx ← price/purchaser entry on click
src/components/CheckInPanel.jsx    ← gate check-in by seat number
src/App.jsx                        ← wires it all together + Realtime subscription
```
