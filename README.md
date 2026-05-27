# FeeTrack

Mobile-focused PWA for tracking client fee subscriptions. Multi-tenant: super admin creates businesses; each owner manages their own clients in Firestore.

## Run locally

```bash
npm install
cp .env.example .env.local   # paste Firebase web config
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Super admin:** `anurag` / `anurag@devil` → `/admin`  
**Business owner:** email + password you create in admin → `/dashboard`

## Deploy on Vercel

1. Push the repo to GitHub and import the project in [Vercel](https://vercel.com).
2. **Settings → Environment Variables** — add all six (copy from `.env.local`):

   | Variable | Example |
   |----------|---------|
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | `AIzaSy...` |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `feetrack-d8552.firebaseapp.com` |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `feetrack-d8552` |
   | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `feetrack-d8552.firebasestorage.app` |
   | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `899500456485` |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | `1:899500456485:web:...` |

3. Enable for **Production**, **Preview**, and **Development**.
4. **Deployments → Redeploy** (required — `NEXT_PUBLIC_*` vars are baked in at build time).
5. In Firebase Console: enable **Firestore** and **Authentication → Email/Password**.

If the site shows “Firebase not configured”, env vars were missing at build — add them and redeploy.

## Firebase (local)

1. Firestore database created (test mode OK for dev).
2. Email/Password auth enabled.
3. Paste `firestore.rules` in Firestore → Rules if needed.
