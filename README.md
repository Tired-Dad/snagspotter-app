# SnagSpotter

Crowdsourced Bunnings sausage sizzle tracker for Australia. Built with React + Vite + Supabase.

## Setup (takes ~15 min)

### 1. Supabase (database)
1. Go to supabase.com → create a free account → New Project
2. Once it's created, go to **SQL Editor** → New Query
3. Paste in everything from `schema.sql` → Run
4. Go to **Project Settings > API** → copy your **Project URL** and **anon public key**

### 2. Local setup
```
npm install
```

Create a file called `.env` in the root folder:
```
VITE_SUPABASE_URL=your-project-url-here
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Test it locally:
```
npm run dev
```

### 3. Push to GitHub
```
git init
git add .
git commit -m "Initial commit"
```
Create a new repo on github.com, then follow their instructions to push (something like):
```
git remote add origin https://github.com/YOUR_USERNAME/snagspotter.git
git branch -M main
git push -u origin main
```

### 4. Deploy on Vercel
1. Go to vercel.com → sign up with GitHub → **Add New Project**
2. Import your `snagspotter` repo
3. Before deploying, add these two Environment Variables (same values as your `.env`):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click Deploy

You'll get a live `.vercel.app` URL in about a minute. That's your app, live on the internet.

### 5. Custom domain (optional, later)
Buy a domain (Namecheap, GoDaddy, whatever), then in Vercel: Project Settings → Domains → add it. Vercel handles the DNS instructions.

## Notes
- Vercel's free Hobby plan is for non-commercial use only. Fine while you're testing/launching for free — if you add donations, ads, or a sponsor later, budget $20/month for Vercel Pro at that point.
- Supabase free tier pauses a project after 7 days with zero database requests. Not an issue once you have real traffic; just log in and unpause if it goes quiet early on.
- Realtime updates are already wired in — when anyone submits a report or upvotes, everyone else's feed updates live, no refresh needed.
