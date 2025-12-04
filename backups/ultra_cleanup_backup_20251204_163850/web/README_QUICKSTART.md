# Quick Start - Web Surfaces

## Overview

This repository contains two web applications:
- **Website** (`web/website/`) - Marketing site (bthwani.com)
- **Web App** (`web/webapp/`) - Customer PWA (app.bthwani.com)

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm or yarn
- Git

## Quick Start

### Website (bthwani.com)

```bash
cd web/website
npm install
cp .env.example .env.local
npm run dev
# Open http://localhost:3001/ar
```

### Web App (app.bthwani.com)

```bash
cd web/webapp
npm install
cp .env.example .env.local
npm run dev
# Open http://localhost:3002/ar
```

## Development

Both applications run on different ports:
- **Website**: Port 3001
- **Web App**: Port 3002

## Project Structure

```
web/
├── website/          # Marketing site
│   ├── src/
│   │   ├── app/      # Next.js App Router
│   │   ├── components/
│   │   └── middleware.ts
│   └── package.json
└── webapp/           # Customer PWA
    ├── src/
    │   ├── app/      # Next.js App Router
    │   ├── components/
    │   └── middleware.ts
    └── package.json
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v3.3.0
- **i18n**: next-intl v3.0.0
- **State Management** (Web App): Zustand v4.4.7

## Internationalization

Both applications support:
- **Locales**: Arabic (`ar`) and English (`en`)
- **Default**: Arabic (RTL)
- **Routing**: `/ar` and `/en` subpaths

## Documentation

- `website/QUICKSTART.md` - Website quick start guide
- `webapp/QUICKSTART.md` - Web app quick start guide
- `IMPLEMENTATION_STATUS.md` - Implementation progress
- `WEBSITE_DEEP_ANALYSIS.md` - Complete analysis

## Next Steps

1. Install dependencies in both projects
2. Set up environment variables
3. Start development servers
4. Begin building pages and components

## Support

For issues or questions, refer to:
- `website/QUICKSTART.md` for website-specific help
- `webapp/QUICKSTART.md` for web app-specific help
- `ERROR_CATALOG.md` for error handling
- `ACCESSIBILITY_CHECKLIST.md` for accessibility guidelines

