# Tech Stack - Web App (app.bthwani.com)

## Framework
- **Next.js 14** (App Router) with Selective SSR
- **React 18** with TypeScript

## Build & Deployment
- **Output**: Hybrid (SSR for entry pages, SPA for app)
- **Hosting**: Node.js server with edge cache
- **Deployment**: Server-side rendering with hydration

## Internationalization
- **Library**: `next-intl` v3.0.0
- **Routing**: `/ar` and `/en` subpaths
- **Default**: Arabic (RTL)
- **Fallback**: English (LTR)

## State Management
- **Client State**: Zustand v4.4.7
- **Server State**: React Query (future)
- **API Client**: Axios with interceptors

## Styling
- **Framework**: Tailwind CSS v3.3.0
- **Design System**: `designsystem/` tokens
- **Components**: `shared/ui/` components

## PWA Features
- **Service Worker**: App-like experience
- **Offline Support**: Cached order list
- **Push Notifications**: Real-time notifications
- **Installable**: Browser install prompts

## Performance
- **LCP Target**: ≤ 2000ms
- **INP Target**: ≤ 150ms
- **CLS Target**: ≤ 0.10
- **Selective SSR**: Entry/landing pages only

## SEO
- **Robots**: `noindex` by default (controlled via `VAR_WEBAPP_ROBOTS_INDEX`)
- **Canonical Tags**: Cross-canonical with marketing site
- **Structured Data**: Schema.org for service pages

## Security
- **Authentication**: JWT (HttpOnly, SameSite=Lax) + CSRF
- **Idempotency**: Required on all POST/PATCH flows
- **Step-Up**: Required for sensitive actions
- **CORS**: Only allows `https://app.bthwani.com`

