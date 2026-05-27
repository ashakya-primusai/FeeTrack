# FeeTrack — Next.js Build Spec

Fee reminder web app for small business owners. Built with Next.js (App Router), Tailwind CSS, and localStorage as the database.

---

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS
- **State**: React `useState` + `useReducer`
- **Persistence**: `localStorage` (key: `feetrack_clients`)
- **Icons**: `lucide-react`
- **Date handling**: native `Date` API (no extra library needed)
- **Fonts**: `next/font` — use `Geist` or `Inter`

No backend. No database. No auth library. Keep it simple.

---

## Project Structure

```
/app
  /login
    page.tsx
  /dashboard
    page.tsx
    layout.tsx
  layout.tsx
  page.tsx               ← redirects to /login or /dashboard

/components
  /ui
    Badge.tsx
    Button.tsx
    Modal.tsx
    Toast.tsx
    ProgressBar.tsx
  ClientTable.tsx
  AddClientModal.tsx
  StatsRow.tsx
  Topbar.tsx
  FilterBar.tsx

/lib
  storage.ts             ← localStorage read/write helpers
  types.ts               ← TypeScript interfaces
  utils.ts               ← date calc, status derivation, formatters
```

---

## Types (`/lib/types.ts`)

```ts
export interface Client {
  id: string;                // uuid (crypto.randomUUID())
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  monthlyFee: number;        // fee per month in ₹
  subscriptionMonths: number;
  amountPaid: number;
  startDate: string;         // ISO date string "YYYY-MM-DD"
  createdAt: string;         // ISO timestamp
}

export type ClientStatus = 'paid' | 'overdue' | 'due_soon' | 'upcoming';

export interface DerivedClient extends Client {
  totalFee: number;
  balance: number;
  dueDate: string;           // ISO date string
  status: ClientStatus;
  overdueDays: number;       // 0 if not overdue
  paidPercent: number;       // 0–100
}

export type FilterType = 'all' | 'paid' | 'unpaid' | 'overdue';
```

---

## Business Logic (`/lib/utils.ts`)

### `deriveClient(client: Client): DerivedClient`

```ts
export function deriveClient(client: Client): DerivedClient {
  const totalFee = client.monthlyFee * client.subscriptionMonths;
  const balance = Math.max(0, totalFee - client.amountPaid);

  // due date = startDate + subscriptionMonths
  const dueDate = new Date(client.startDate);
  dueDate.setMonth(dueDate.getMonth() + client.subscriptionMonths);
  const dueDateStr = dueDate.toISOString().slice(0, 10);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffMs = today.getTime() - dueDate.getTime();
  const diffDays = Math.floor(diffMs / 86_400_000);

  let status: ClientStatus;
  if (client.amountPaid >= totalFee) {
    status = 'paid';
  } else if (diffDays > 0) {
    status = 'overdue';
  } else if (diffDays > -7) {
    status = 'due_soon';
  } else {
    status = 'upcoming';
  }

  return {
    ...client,
    totalFee,
    balance,
    dueDate: dueDateStr,
    status,
    overdueDays: status === 'overdue' ? diffDays : 0,
    paidPercent: Math.min(100, Math.round((client.amountPaid / totalFee) * 100)),
  };
}
```

### Other utils

```ts
export function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN');
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export function getInitials(firstName: string, lastName: string): string {
  return (firstName[0] + lastName[0]).toUpperCase();
}
```

---

## Storage (`/lib/storage.ts`)

```ts
const KEY = 'feetrack_clients';

export function getClients(): Client[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveClients(clients: Client[]): void {
  localStorage.setItem(KEY, JSON.stringify(clients));
}

export function addClient(client: Client): void {
  saveClients([...getClients(), client]);
}

export function updateClient(updated: Client): void {
  saveClients(getClients().map(c => c.id === updated.id ? updated : c));
}

export function deleteClient(id: string): void {
  saveClients(getClients().filter(c => c.id !== id));
}
```

---

## Auth

Hardcoded. No JWT. No session. Use `localStorage` key `feetrack_auth`.

```ts
// /lib/auth.ts
const CREDENTIALS = { username: 'admin', password: 'feetrack2024' };

export function login(username: string, password: string): boolean {
  if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
    localStorage.setItem('feetrack_auth', 'true');
    return true;
  }
  return false;
}

export function logout(): void {
  localStorage.removeItem('feetrack_auth');
}

export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('feetrack_auth') === 'true';
}
```

In `app/page.tsx`, redirect based on `isAuthenticated()`:

```ts
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace(isAuthenticated() ? '/dashboard' : '/login');
  }, []);
  return null;
}
```

Guard `/dashboard/layout.tsx` — redirect to `/login` if not authenticated.

---

## Pages

### `/login` — Login Page

Simple centered card. No navigation.

Fields:
- Username (text input)
- Password (password input)
- Sign in button

On submit: call `login()`. On success → `router.push('/dashboard')`. On failure → show inline error "Invalid username or password."

Show hint below the form: `admin / feetrack2024`

### `/dashboard` — Main App

Layout has a `<Topbar>` with brand name "FeeTrack", business name "Sharma & Co.", and a Sign out button.

Page content (below topbar):
1. `<StatsRow>` — 4 stat cards
2. `<FilterBar>` — phone search + filter buttons + Add client button
3. `<ClientTable>` — the data table

All client data is loaded from localStorage on mount via `useEffect`. Store in component state. Re-derive on each render using `deriveClient()`.

---

## Components

### `<StatsRow>`

4 cards in a grid (`grid-cols-2 md:grid-cols-4`):

| Label | Value | Color |
|---|---|---|
| Total clients | `clients.length` | default |
| Overdue | count of overdue | red |
| Paid | count of paid | green |
| Pending amount | sum of `balance` for unpaid | amber |

### `<FilterBar>`

Left side:
- Phone search input with phone icon — filters by partial match on `client.phone` (strip spaces before comparing)
- Filter button group: **All · Unpaid · Paid · Overdue** — active button has dark background

Right side:
- "Add client" button → opens `<AddClientModal>`

Filtering logic: phone search AND status filter are applied together.

- `all` → no status filter
- `paid` → `status === 'paid'`
- `unpaid` → `status !== 'paid'`
- `overdue` → `status === 'overdue'`

### `<ClientTable>`

Scrollable table (`overflow-x-auto`). Columns:

| # | Column | Notes |
|---|---|---|
| 1 | Client | Avatar initials circle + name + email below |
| 2 | Phone | Plain text |
| 3 | Subscription | e.g. "6 mo · ₹2,000/mo" |
| 4 | Fee paid / total | Progress bar + "₹X / ₹Y" label |
| 5 | Start date | Formatted |
| 6 | Due date | Formatted |
| 7 | Status | Colored badge |
| 8 | Overdue | Days overdue (e.g. "3 days") or "—" |
| 9 | Actions | Icon buttons |

**Status badges:**

| Status | Label | Tailwind classes |
|---|---|---|
| `overdue` | Overdue | `bg-red-100 text-red-800` |
| `due_soon` | Due soon | `bg-amber-100 text-amber-800` |
| `paid` | Paid | `bg-green-100 text-green-800` |
| `upcoming` | Upcoming | `bg-blue-100 text-blue-800` |

**Overdue column:** Show `X day(s)` in red with a warning icon if `overdueDays > 0`, else `—` in muted color.

**Progress bar:** thin bar (h-1.5), green if ≥80%, amber if ≥50%, red if <50%.

**Action buttons (icon-only with tooltip):**

- Bell icon → "Send reminder" — shows toast: `Reminder sent to {name} ({phone})`
- Check icon → "Mark as paid" — sets `amountPaid = totalFee`, saves to localStorage, re-renders
- Trash icon → "Delete" — removes from localStorage, re-renders

Hide bell + check if status is `paid`. Always show trash.

Empty state: centered message "No clients match this filter." when filtered list is empty.

### `<AddClientModal>`

Full-screen overlay with centered card. Close on backdrop click or Cancel button.

**Section 1 — Personal details**

| Field | Type | Required |
|---|---|---|
| First name | text | yes |
| Last name | text | yes |
| Phone | text | yes |
| Email | email | no |

**Section 2 — Subscription & fees**

| Field | Type | Required | Notes |
|---|---|---|---|
| Monthly fee (₹) | number | yes | |
| Subscription months | number | yes | min 1, max 60 |
| Amount paid (₹) | number | no | defaults to 0 |
| Start date | date | yes | |

**Live fee summary** (appears as soon as monthly fee + months + start are filled):

```
Total fee        ₹12,000
Amount paid      ₹6,000
Balance due      ₹6,000
Due date         27 Nov 2025
```

Render this in a muted bg box that updates on every keystroke.

On "Add client":
- Validate required fields — show inline error if missing
- Create `Client` object with `id: crypto.randomUUID()`
- Call `addClient()` from storage
- Close modal, refresh table, show toast "Priya Sharma added."

### `<Toast>`

Bottom-right fixed position. Auto-dismisses after 3 seconds. Dark background, white text, rounded.

Use a simple queue: array of `{ id, message }`. New toasts append; dismissed ones are removed.

---

## Seed Data

Pre-populate localStorage on first load (only if key is empty) with 5 sample clients so the app doesn't open empty:

```ts
const SEED_CLIENTS: Client[] = [
  {
    id: '1', firstName: 'Priya', lastName: 'Sharma',
    phone: '+91 98100 11234', email: 'priya@gmail.com',
    monthlyFee: 3000, subscriptionMonths: 6, amountPaid: 6000,
    startDate: '2025-11-27', createdAt: new Date().toISOString(),
  },
  {
    id: '2', firstName: 'Arun', lastName: 'Verma',
    phone: '+91 99870 43210', email: 'arun@outlook.com',
    monthlyFee: 2000, subscriptionMonths: 3, amountPaid: 2000,
    startDate: '2026-03-01', createdAt: new Date().toISOString(),
  },
  {
    id: '3', firstName: 'Meena', lastName: 'Kapoor',
    phone: '+91 70012 55678', email: 'meena@gmail.com',
    monthlyFee: 1500, subscriptionMonths: 12, amountPaid: 13500,
    startDate: '2025-06-15', createdAt: new Date().toISOString(),
  },
  {
    id: '4', firstName: 'Suresh', lastName: 'Nair',
    phone: '+91 90088 22100', email: 'suresh@yahoo.com',
    monthlyFee: 5000, subscriptionMonths: 6, amountPaid: 30000,
    startDate: '2025-12-01', createdAt: new Date().toISOString(),
  },
  {
    id: '5', firstName: 'Divya', lastName: 'Bose',
    phone: '+91 81234 99000', email: 'divya@gmail.com',
    monthlyFee: 4000, subscriptionMonths: 4, amountPaid: 8000,
    startDate: '2025-12-27', createdAt: new Date().toISOString(),
  },
];
```

Seed logic (run once on dashboard mount):

```ts
if (getClients().length === 0) {
  saveClients(SEED_CLIENTS);
}
```

---

## Tailwind Design Tokens

Use these consistently. Do not use arbitrary values.

```
Background:  bg-white, bg-gray-50, bg-gray-100
Text:        text-gray-900, text-gray-500, text-gray-400
Borders:     border border-gray-200
Radius:      rounded-lg (cards), rounded-md (inputs/buttons), rounded-full (badges, avatars)
Shadows:     shadow-sm only
Topbar:      bg-[#1a1a2e] text-white
Primary btn: bg-[#1a1a2e] hover:bg-[#16213e] text-white
```

---

## Setup Commands

```bash
npx create-next-app@latest feetrack \
  --typescript --tailwind --eslint \
  --app --src-dir=false --import-alias="@/*"

cd feetrack
npm install lucide-react
npm run dev
```

---

## Key Constraints

- All components that use `localStorage` or `useRouter` must be `'use client'` components.
- Use `useEffect` to load localStorage — never read it during SSR.
- No `<form>` elements — use `onClick` handlers on buttons.
- Mobile responsive: table scrolls horizontally on small screens (`overflow-x-auto`). Stats grid is 2-col on mobile, 4-col on md+.
- Keep all logic in `/lib` — components only call helpers, never manipulate localStorage directly.

---

## Future (not in this build)

- WhatsApp / SMS reminder via Twilio
- Edit client details
- Export to CSV / Excel
- Real auth (NextAuth or Clerk)
- Supabase or PlanetScale as real DB
- Reminder history log
