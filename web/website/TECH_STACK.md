# Tech Stack - Website (bthwani.com)

## Framework
- **Next.js 14** (App Router) with Static Export (SSG)
- **React 18** with TypeScript

## Build & Deployment
- **Output**: Static Site Generation (SSG) via `next export`
- **Hosting**: Edge CDN (Bunny CDN)
- **Deployment**: Static files served from CDN

## Internationalization
- **Library**: `next-intl` v3.0.0
- **Routing**: `/ar` and `/en` subpaths
- **Default**: Arabic (RTL)
- **Fallback**: English (LTR)

## Styling
- **Framework**: Tailwind CSS v3.3.0
- **Design System**: `designsystem/` tokens
- **Components**: `shared/ui/` components

## Performance
- **LCP Target**: ≤ 2000ms
- **INP Target**: ≤ 150ms
- **CLS Target**: ≤ 0.10
- **Caching**: Edge cache with explicit TTL

## SEO
- **Robots**: Allow + sitemap + structured data
- **Structured Data**: Schema.org markup
- **Canonical Tags**: Self-referencing

## Security
- Security headers (CSP, HSTS, COOP/CORP)
- No authentication required (public site)
- GET-only operations via cached/proxy endpoints

