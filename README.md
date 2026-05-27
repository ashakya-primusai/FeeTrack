# FeeTrack

Mobile-focused PWA for tracking client fee subscriptions. Multi-tenant: super admin creates businesses; each owner manages their own clients in Firestore.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Accounts

| Role | Login | Goes to |
|------|--------|---------|
| **Super admin** (you) | Username: `anurag` · Password: `anurag@devil` | `/admin` — create businesses |
| **Business owner** | Email + password you set when creating the business | `/dashboard` — manage clients |

## Firebase setup

1. **Firestore** — create database (test mode OK for dev).
2. **Authentication** → Sign-in method → enable **Email/Password**.
3. Copy web config into `.env.local`.
4. Deploy `firestore.rules` (or paste in console).

Restart dev server after env changes.

## Super admin flow

1. Sign in as `anurag` / `anurag@devil`
2. **Add business** — business name, owner email, password
3. Owner signs in at `/login` with that email and password

Each business’s clients are isolated by `businessId` in Firestore.
# FeeTrack
