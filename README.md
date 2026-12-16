This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Admin console

Sign in with an account whose database `users.role` is `admin`, then open
`/admin`. The API checks the current database role and account status on every
authenticated request; hiding the admin navigation link is only a UI detail,
not the access-control boundary.

The web frontend also supports member sign-up/sign-in, financial onboarding,
personal dashboard, transactions, savings goals, profile updates, and AI chat.
Member pages use the authenticated Railway API configured by
`NEXT_PUBLIC_API_URL` (defaults to
`https://backend-celengance-production.up.railway.app`). User data and
mutations are fetched from the API; unavailable backend features are surfaced
instead of being presented as saved preferences.
The dashboard and financial profile show an AI-generated financial health score
based on the member's recorded transactions and savings goals.

The user web flow supports AI receipt scanning while adding a transaction,
goal-based savings withdrawals for expenses, monthly AI savings allocations,
goal transfers, and goal editing/deletion. Goal actions use the same backend
routes as the mobile app.

The admin summary shows aggregate platform metrics; it does not expose
per-member financial summaries, transactions, or goals. Member account
management and AI allocation review remain available to admins.

Before deploying the backend changes, run these SQL migrations once, in order,
against the Celengance database. The paths below are relative to the repository
root. These are for databases created before the admin feature; a fresh database
built from the updated `backend/src/models/schema.sql` already includes these
changes and should not run the migrations again:

```text
backend/src/models/migrations/20261102_admin_dashboard.sql
backend/src/models/migrations/20261102_ai_review_source.sql
backend/src/models/migrations/20261102_admin_dashboard_indexes.sql
```

The admin console can create and edit member accounts, suspend or block access,
and reactivate an account. Blocking is reversible and does not erase the
member's financial records. Suspended and blocked accounts are denied access
both at login and on subsequent API requests.

AI quality control is a post-generation review of the stored allocation
percentages. It shows the AI's three raw percentages, whether they total 100,
and the normalized percentages the application saved. It does not show member
identity, prompts, transaction data, or monetary amounts, and an admin review
does not retract or change recommendations a member has already seen. Only
allocations produced after this feature is deployed are eligible; fallback and
older allocations are not presented as AI-generated results.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
