# Book Wise

Book Wise is a library management web app built with Next.js (App Router). Readers can browse the catalog, view book details, borrow books, and manage their profile. Admins can manage books, users, and account requests.

## Features

**Readers**
- Sign up and sign in, with account requests reviewed by an admin
- Browse the book catalog and open book details
- Borrow books
- Personal profile page
- Book cover images uploaded through ImageKit

**Admins**
- Admin dashboard
- Create, edit, and delete books
- Manage users
- Review account requests

**Platform**
- Authentication with NextAuth
- Rate limiting backed by Redis
- Transactional email with Resend
- Onboarding workflow endpoint

## Tech Stack

- Next.js (App Router) and React
- TypeScript
- Tailwind CSS with shadcn/ui components
- NextAuth for authentication
- Drizzle ORM for the database schema and migrations
- Redis for rate limiting
- ImageKit for image uploads
- Resend for email



## Project Structure

```
app/
├── (auth)/          Sign-in and sign-up pages
├── (root)/          Reader-facing pages (home, book details, profile)
├── admin/           Admin dashboard (books, users, account requests)
├── api/             Route handlers (NextAuth, ImageKit, onboarding workflow)
└── layout.tsx       Root layout
components/
├── admin/           Admin-only components
├── ui/              shadcn/ui primitives
└── ...              Shared components
database/            Drizzle client, schema, and Redis client
lib/
├── actions/         Server actions for readers
├── admin/actions/   Server actions for admins
└── ...              Config, email, rate limiting, validation, utilities
migrations/          Drizzle migrations
public/              Static assets
styles/              Admin styles
proxy.ts             Request proxy
```
