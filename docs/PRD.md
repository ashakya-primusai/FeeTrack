# FeeTrack — Product Requirements Document

**Version:** 1.0  
**Last updated:** May 2026  
**Status:** Live (MVP+)

---

## 1. Executive Summary

FeeTrack is a mobile-first Progressive Web App (PWA) for small fitness businesses—primarily gyms in India—to track client membership fees, record payments, send WhatsApp overdue reminders, and manage sales enquiries (leads).

The product is **multi-tenant**: a platform super admin provisions business accounts; each business owner operates in an isolated workspace scoped by `businessId`. Feature access (Clients vs Leads) is configurable per business.

**Core value proposition:** Replace spreadsheets and mental tracking with a simple, always-available fee dashboard that shows who owes what, when it's due, and lets owners nudge overdue clients via WhatsApp in seconds.

---

## 2. Problem Statement

Gym and small-business owners in India commonly:

- Track member fees in notebooks, Excel, or WhatsApp chats
- Forget who paid, who is overdue, and for how many months
- Manually message each overdue member one by one
- Lose track of walk-in enquiries before they convert to paying members

Existing tools are either too complex (full gym management suites) or too generic (CRMs not built for subscription fee cycles with partial payments and renewals).

---

## 3. Goals & Success Metrics

### Goals

| Goal | Description |
|------|-------------|
| **G1** | Give owners a single view of all clients, fees due, and payment status |
| **G2** | Make recording payments fast (including partial and renewal payments) |
| **G3** | Reduce time to remind overdue clients (WhatsApp deep links) |
| **G4** | Separate lead/enquiry tracking from paying client management |
| **G5** | Allow platform admin to onboard and configure businesses without code |

### Success Metrics (target)

| Metric | Target |
|--------|--------|
| Time to record a payment | < 30 seconds |
| Time to see all overdue clients | < 5 seconds (open app) |
| Owner weekly active usage | ≥ 3 sessions/week during billing week |
| Payment recording accuracy | 100% audit trail via payment history |

---

## 4. Personas

### 4.1 Super Admin (Platform Operator)

- **Who:** FeeTrack operator / gym chain administrator
- **Needs:** Create business accounts, set owner credentials, enable/disable Clients and Leads per business
- **Access:** `/admin` via server-authenticated session

### 4.2 Business Owner (Gym Manager)

- **Who:** Gym owner or front-desk staff
- **Needs:** Add clients, track fees, record payments, message overdue members, manage enquiries
- **Access:** `/dashboard` and/or `/dashboard/leads` via Firebase Auth
- **Device:** Primarily mobile phone

### 4.3 End Client (Gym Member)

- **Who:** Paying gym member (not a FeeTrack user)
- **Interaction:** Receives WhatsApp reminders; no app login

### 4.4 Lead (Prospect)

- **Who:** Person who enquired but hasn't joined
- **Interaction:** Tracked in Leads module; no app login

---

## 5. Product Scope

### 5.1 In Scope (v1 — Built)

| Module | Features |
|--------|----------|
| **Auth** | Unified login; super admin (server cookie); owner (Firebase email/password) |
| **Admin** | List/create/edit businesses; Clients/Leads feature toggles |
| **Clients** | CRUD (no edit), fee derivation, status filters, stats, payment recording, payment history |
| **Leads** | CRUD, status pipeline, search, date filters, stats |
| **Profile** | Edit gym name; hardcoded logo by owner email |
| **WhatsApp** | Per-client reminder; bulk overdue modal (one chat at a time) |
| **PWA** | Installable, offline shell, service worker |

### 5.2 Out of Scope (v1)

- Automated WhatsApp/SMS sending (API)
- Edit client details after creation
- Lead → client conversion workflow
- CSV/Excel export
- Owner password reset in-app
- Multi-currency / non-India locales
- Invoicing / receipts
- Native iOS/Android apps
- Cross-tenant analytics for super admin

---

## 6. User Stories

### Super Admin

| ID | Story | Priority | Status |
|----|-------|----------|--------|
| SA-1 | As super admin, I log in with username/password so I can manage businesses | P0 | ✅ Done |
| SA-2 | As super admin, I create a business with owner email, password, and feature toggles | P0 | ✅ Done |
| SA-3 | As super admin, I edit a business name and enable/disable Clients or Leads | P0 | ✅ Done |
| SA-4 | As super admin, I see which businesses have Clients/Leads on or off | P1 | ✅ Done |

### Business Owner — Clients

| ID | Story | Priority | Status |
|----|-------|----------|--------|
| CO-1 | As owner, I see total clients, overdue count, paid count, and pending amount | P0 | ✅ Done |
| CO-2 | As owner, I add a client with name, phone, subscription, amount paid, start date | P0 | ✅ Done |
| CO-3 | As owner, I filter clients by phone and status (all/unpaid/paid/overdue) | P0 | ✅ Done |
| CO-4 | As owner, I record a partial or full payment with optional fee update | P0 | ✅ Done |
| CO-5 | As owner, I record renewal payments when a subscription has ended | P0 | ✅ Done |
| CO-6 | As owner, I view payment history per client | P1 | ✅ Done |
| CO-7 | As owner, I send a WhatsApp reminder to one overdue client | P1 | ✅ Done |
| CO-8 | As owner, I message all overdue clients via a guided queue | P1 | ✅ Done |
| CO-9 | As owner, I delete a client and their payment history | P1 | ✅ Done |
| CO-10 | As owner, I edit client details after creation | P2 | ❌ Not built |

### Business Owner — Leads

| ID | Story | Priority | Status |
|----|-------|----------|--------|
| LE-1 | As owner, I add an enquiry with name, phone, source, status, notes | P0 | ✅ Done |
| LE-2 | As owner, I filter leads by status, date range, and search | P1 | ✅ Done |
| LE-3 | As owner, I edit lead details and update status through the pipeline | P0 | ✅ Done |
| LE-4 | As owner, I see lead stats (new, in progress, converted) | P1 | ✅ Done |
| LE-5 | As owner, I convert a lead into a paying client in one action | P2 | ❌ Not built |

### Business Owner — Profile

| ID | Story | Priority | Status |
|----|-------|----------|--------|
| PR-1 | As owner, I edit my gym name shown in the top bar | P1 | ✅ Done |
| PR-2 | As owner, I upload my gym logo | P2 | ⚠️ Hardcoded by dev email only |
| PR-3 | As owner, I navigate between Clients and Leads tabs | P0 | ✅ Done |

---

## 7. Functional Requirements

### 7.1 Authentication

| Req | Description |
|-----|-------------|
| AUTH-1 | Login page accepts username (super admin) or email (owner) + password |
| AUTH-2 | Super admin credentials validated server-side; session stored in httpOnly cookie (7-day HMAC-signed token) |
| AUTH-3 | Owner credentials validated via Firebase Auth; session stored in localStorage |
| AUTH-4 | `/admin` protected by middleware + client layout guard |
| AUTH-5 | Owner routes protected by Firebase session + role check |
| AUTH-6 | Super admin and owner sessions are mutually exclusive on login |

### 7.2 Fee & Billing Logic

| Req | Description |
|-----|-------------|
| BILL-1 | Monthly fee = `amountPaid / subscriptionMonths` when paid at signup; default ₹1,000/mo if unpaid |
| BILL-2 | Due date = start date + subscription months (calendar months) |
| BILL-3 | After due date, subscription is "ended"; renewal months = `floor(daysPastDue / 30) + 1` |
| BILL-4 | Status: `paid`, `overdue`, `due_soon` (within 7 days of due), `upcoming` |
| BILL-5 | Partial payments accumulate toward current period total; renewal resets subscription window |
| BILL-6 | Amount paid at signup must divide evenly across subscription months |

### 7.3 Payments

| Req | Description |
|-----|-------------|
| PAY-1 | Every payment creates an immutable record in `payments` collection |
| PAY-2 | Payment kinds: `initial` (add client), `partial` (in-period), `renewal` (post-overdue) |
| PAY-3 | Payment history shows amount, months, monthly fee, kind, date per client |
| PAY-4 | Deleting a client deletes all associated payment records |

### 7.4 WhatsApp

| Req | Description |
|-----|-------------|
| WA-1 | Per-client reminder opens `wa.me/{phone}?text={message}` with gym name in template |
| WA-2 | Bulk overdue opens modal with editable message and per-client Send / Send next queue |
| WA-3 | Phone numbers normalized: strip non-digits, prepend `91` for 10-digit Indian numbers |
| WA-4 | Mobile uses same-tab navigation for better WhatsApp app handoff |

### 7.5 Feature Toggles

| Req | Description |
|-----|-------------|
| FT-1 | Each business has `clientsEnabled` and `leadsEnabled` (default: both true) |
| FT-2 | At least one must remain enabled |
| FT-3 | Disabled pages hidden from nav and blocked by route redirect |
| FT-4 | If both disabled, owner sees "No pages enabled" empty state |

### 7.6 Leads

| Req | Description |
|-----|-------------|
| LD-1 | Lead statuses: `new`, `contacted`, `follow_up`, `converted`, `lost` |
| LD-2 | Source presets: Website, Referral, Walk-in, Social media, Phone call, Other |
| LD-3 | Filters: status, date range (from/to), sort (newest/oldest), text search |
| LD-4 | Leads stored in separate Firestore collection from clients |

---

## 8. Information Architecture

```
/
├── /login                    → Unified login
├── /admin                    → Super admin: business management
└── /dashboard                → Owner workspace
    ├── /dashboard            → Clients (fees)
    └── /dashboard/leads      → Leads (enquiries)

API
├── POST /api/auth/superadmin/login
├── POST /api/auth/superadmin/logout
└── GET  /api/auth/superadmin/session
```

---

## 9. Data Model

### Firestore Collections

#### `businesses`
| Field | Type | Notes |
|-------|------|-------|
| id | string | UUID, document ID |
| name | string | Gym/business display name |
| email | string | Owner login (lowercase) |
| authUid | string | Firebase Auth UID |
| clientsEnabled | boolean | Default true |
| leadsEnabled | boolean | Default true |
| createdAt | ISO string | |

#### `clients`
| Field | Type | Notes |
|-------|------|-------|
| id | string | UUID |
| businessId | string | Tenant scope |
| firstName, lastName | string | |
| phone | string | |
| email | string? | Optional, rarely used in UI |
| monthlyFee | number | INR |
| subscriptionMonths | number | |
| amountPaid | number | Current period |
| startDate | YYYY-MM-DD | |
| createdAt | ISO string | |

#### `payments`
| Field | Type | Notes |
|-------|------|-------|
| id | string | UUID |
| businessId, clientId | string | |
| amount | number | INR |
| monthsPaid | number | |
| monthlyFee | number | At time of payment |
| updateMonthlyFee | boolean | |
| kind | `initial` \| `partial` \| `renewal` | |
| paidAt, createdAt | ISO string | |

#### `leads`
| Field | Type | Notes |
|-------|------|-------|
| id | string | UUID |
| businessId | string | Tenant scope |
| firstName, lastName, phone | string | |
| email, source, notes | string? | |
| status | enum | See LD-1 |
| createdAt | ISO string | |

### Derived (not stored)

Client fee fields computed in `deriveClient()`: `totalFee`, `feesDue`, `dueDate`, `status`, `overdueDays`, `subscriptionEnded`, `renewalMonthsOwed`.

---

## 10. Technical Architecture

| Layer | Stack |
|-------|-------|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS v4, Lucide icons |
| Database | Firebase Firestore (client-side SDK) |
| Auth | Firebase Auth (owners) + HMAC cookie (super admin) |
| Hosting | Vercel |
| PWA | Service worker + web manifest |

**Architecture note:** No server-side data API. All Firestore reads/writes occur in the browser. Real-time updates via `onSnapshot` + `useSyncExternalStore`.

---

## 11. Environment & Configuration

### Client (`NEXT_PUBLIC_*`)
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

### Server-only
- `SUPER_ADMIN_USERNAME`
- `SUPER_ADMIN_PASSWORD`
- `SUPER_ADMIN_SESSION_SECRET`

### Developer config (code)
- `lib/business-logos.ts` — email → logo URL map

---

## 12. Non-Functional Requirements

| Category | Requirement | Current State |
|----------|-------------|---------------|
| **Performance** | Dashboard loads < 3s on 4G | ✅ Client-side cache |
| **Mobile** | Usable on phone screens | ✅ Card layouts, safe areas |
| **PWA** | Installable on home screen | ✅ |
| **Security** | Tenant data isolation | ❌ Firestore rules open (`allow read, write: if true`) |
| **Security** | Super admin creds not in client bundle | ✅ Server env vars |
| **Availability** | Works offline for viewing | ❌ Requires network for Firestore |
| **Scalability** | 500 clients per business | ⚠️ No pagination yet |

---

## 13. Known Limitations

1. **Firestore security rules are fully open** — critical production blocker
2. **No edit client** — must delete and re-add to fix mistakes
3. **WhatsApp is manual** — opens app; user taps Send; bulk is one-by-one
4. **WhatsApp cannot pre-select multiple numbers** — platform API limitation
5. **Logos hardcoded** — not owner-self-service
6. **No lead → client conversion**
7. **No export, no reminder log, no audit trail**
8. **INR / India phones only**
9. **Owner session in localStorage** — XSS risk surface

---

## 14. Integrations

### Current

| Integration | Purpose | Status |
|-------------|---------|--------|
| Firebase Auth | Owner login | ✅ Live |
| Firebase Firestore | All data | ✅ Live |
| WhatsApp (`wa.me`) | Manual reminders | ✅ Live |

### Planned / Discussed

| Integration | Purpose | Effort | Notes |
|-------------|---------|--------|-------|
| **Zapier Webhook** | Bulk automated WhatsApp via Wati/Twilio/Meta API | Medium | Requires WhatsApp Business API + templates + per-message cost |
| **Twilio SMS** | SMS fallback for reminders | Medium | Original spec item |
| **Firebase Storage** | Owner logo upload | Low | Previously built, removed |

#### Zapier Integration (Proposed Design)

```
FeeTrack "Msg overdue"
  → POST https://hooks.zapier.com/hooks/catch/...
  → Payload: { businessName, message, clients: [{ name, phone, feesDue }] }
  → Zap: Loop → WhatsApp provider send template
```

**Prerequisites:** Zapier Starter+, WhatsApp Business API account, approved message templates.

---

## 15. Roadmap

### Phase 1 — Production Hardening (P0)

- [ ] Firestore security rules scoped by `authUid` / `businessId`
- [ ] Edit client modal
- [ ] Remove hardcoded credentials from README

### Phase 2 — Owner Productivity (P1)

- [ ] Lead → client conversion (pre-fill Add Client modal)
- [ ] Reminder send log (track WhatsApp opens)
- [ ] CSV export (clients, payments, leads)
- [ ] Owner password change / reset

### Phase 3 — Messaging Automation (P2)

- [ ] Zapier webhook integration (configurable per business)
- [ ] WhatsApp Business API direct integration (optional, skip Zapier)
- [ ] Customizable reminder message templates per business

### Phase 4 — Platform Growth (P3)

- [ ] Self-service logo upload
- [ ] Super admin cross-tenant analytics
- [ ] Payment receipts / PDF
- [ ] Scheduled overdue digest (email or push)
- [ ] Multi-location businesses

---

## 16. Open Questions

| # | Question | Owner |
|---|----------|-------|
| 1 | Should Zapier webhook URL be per-business (admin sets) or global env? | Product |
| 2 | Is ₹1,000 default monthly fee correct for all gyms or should it be configurable? | Product |
| 3 | Do we need SMS fallback for members without WhatsApp? | Product |
| 4 | Should super admin be able to impersonate / view owner dashboard? | Product |
| 5 | Billing model for FeeTrack itself (SaaS pricing per business)? | Business |

---

## 17. Appendix

### A. Client Status Definitions

| Status | Condition |
|--------|-----------|
| `paid` | No fees due; subscription active |
| `overdue` | Subscription ended and fees due > 0 |
| `due_soon` | Fees due or due date within 7 days |
| `upcoming` | Due date more than 7 days away |

### B. Payment Kind Definitions

| Kind | When |
|------|------|
| `initial` | Client added with amount paid > 0 |
| `partial` | Payment during active subscription period |
| `renewal` | Payment after subscription ended (overdue) |

### C. Default WhatsApp Reminder Template

```
Hi, this is a reminder from {gymName} that your membership fee is overdue.
Please clear the pending amount at your earliest convenience. Thank you!
```

### D. Related Documents

- `README.md` — setup and deployment
- `.env.example` — environment variables
- `_tmp/feetrack-spec.md` — original spec (superseded)
- `firestore.rules` — security rules (needs hardening)

---

*This document reflects the product as built in the FeeTrack repository as of May 2026.*
