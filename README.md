# AnyTop Merchant Portal (Next.js + Redux)

Merchant Management System UI matching `AnyTop_System_V1_2.xlsx`, with brand
colors sampled directly from the Byte Bridges logo.

Stack: **Next.js 16.1.4**, **React 19.2.3**, **Redux Toolkit + react-redux**,
Tailwind CSS, **pnpm**.

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 — you'll land on the **Login** screen.

## Styling

Fully converted to **Tailwind CSS utility classes** (no inline `style` for
layout/spacing/color, except a few chart color props that recharts requires
as raw values). This fixes a real bug from the earlier version: inline
`style` always beats a CSS class in specificity, so a hand-written responsive
media-query rule silently lost to an inline `gridTemplateColumns`. With
Tailwind, breakpoints live in the className itself (`grid-cols-1
lg:grid-cols-[1.3fr_1fr]`), so there's no separate rule to lose that fight.
Brand colors and fonts are wired into `tailwind.config.ts` (`primary`,
`primaryLight`, `navy`, `sidebar`, `sidebarMuted`, `ink`, `muted`, `line`,
`success`, `danger`, `warning`) and `app/globals.css` (Google Fonts import +
the sync-pulse keyframe), so you can use plain class names like `bg-primary`
or `text-danger` anywhere.

## Login

There's no real backend, so authentication is mocked against the seeded
`users` list (`store/slices/usersSlice.ts`). Any password works as long as
the email matches a seeded user. Use the **quick demo login** buttons on the
login screen to instantly sign in as Admin / Manager / Finance / Frontline
Staff and see how the sidebar changes. Logout is in the user menu (top right).

## What's new in this version

- **Exact brand colors** sampled from the logo: navy `#032F5B`, blue
  `#115A9D`, light blue `#2A81C6`, muted gray `#6B6D6E`.
- **Real login/logout flow** (`store/slices/authSlice.ts`).
- **User Management**, as a collapsible sidebar dropdown with three full
  CRUD pages:
  - **Users** (`store/slices/usersSlice.ts`) — add/edit/delete portal staff.
  - **Roles** (`store/slices/rolesSlice.ts`) — add/edit/delete roles. System
    roles (Admin, Manager, Finance, Frontline Staff, Merchant) have locked
    names but editable descriptions; custom roles are fully editable.
  - **Permissions** (`store/slices/permissionsSlice.ts`) — a role × page
    checkbox matrix that *actually drives* sidebar visibility. Admin always
    keeps full access so you can't lock yourself out.
- **Merchants** — a separate CRUD page (`store/slices/merchantsSlice.ts`) for
  B2B merchant accounts (KBZ Bank, Wave Money, etc.). Deliberately **not**
  merged with the Users table — merchants authenticate via API keys, not
  staff logins. "Merchant" still exists as a role in the Roles tab for
  permission-grouping purposes.
- **More realistic data everywhere**: Transactions now include merchant,
  channel, and fee columns plus pagination; Financial Reports has a 7-day
  volume trend and settlement math; Audit Logs has module + IP columns;
  Balance & Credit has a trend chart, utilization bar, and an API configs
  table; Operator Status shows latency, 30-day uptime, and last incident;
  Security · Keys has a full rotation history and a real "download public
  key" action; Merchant Profile has registration/tax/bank fields and
  notification toggles.
- **Responsive, collapsible sidebar**: a chevron toggle collapses it to
  icons-only on desktop; below 1024px it becomes an off-canvas drawer opened
  with the hamburger icon in the top bar, with a backdrop to close it.

## State management

One Redux slice per resource, combined in `store/store.ts`:
`auth`, `ui`, `users`, `roles`, `permissions`, `merchants`, `transactions`,
`audit`, `operators`, `balance`, `security`, `profile`.
`components/StoreProvider.tsx` wraps the app (see `app/layout.tsx`).
`store/hooks.ts` exports typed `useAppDispatch` / `useAppSelector`.

## Notes

- Everything is in-memory/mock — replace each slice's initial state and add
  `createAsyncThunk` calls to wire up the real `/api/portal/...` endpoints.
- Split each view into its own route (`app/transactions/page.tsx`, etc.) if
  you want real Next.js routing instead of the current single-page,
  Redux-driven navigation.
