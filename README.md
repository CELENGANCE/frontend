# Celengance Admin

The web frontend is an administrator-only console. It provides platform
analytics, member account management, and review of AI-generated allocations.
Personal finance features and public account registration are available only
outside this web console.

## Run locally

```bash
npm install
npm run dev
```

By default, the frontend connects to `http://localhost:4000`. Set
`NEXT_PUBLIC_API_URL` if the backend runs at a different address. Sign in with
an active account whose backend role is `admin`; non-admin accounts are denied.

The admin console uses the authenticated `/api/admin` endpoints. Authorization
is enforced by the backend as well as by the frontend login flow.
