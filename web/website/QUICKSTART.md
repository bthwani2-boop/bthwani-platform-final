# Quick Start Guide - Website (bthwani.com)

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm or yarn
- Git

## Installation

1. **Navigate to website directory**:
   ```bash
   cd web/website
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

## Development

1. **Start development server**:
   ```bash
   npm run dev
   ```

2. **Open in browser**:
   - Arabic (default): http://localhost:3001/ar
   - English: http://localhost:3001/en

## Available Scripts

- `npm run dev` - Start development server (port 3001)
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking
- `npm run export` - Export static site (SSG)

## Project Structure

```
web/website/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── [locale]/     # Localized routes
│   │   ├── layout.tsx   # Root layout
│   │   └── page.tsx     # Root redirect
│   ├── components/       # React components
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   └── middleware.ts     # i18n middleware
├── public/               # Static assets
├── package.json
├── tsconfig.json
├── next.config.js
└── tailwind.config.js
```

## Internationalization

- **Locales**: Arabic (`ar`) and English (`en`)
- **Default**: Arabic (RTL)
- **Routing**: `/ar` and `/en` subpaths
- **Library**: `next-intl` v3.0.0

## Styling

- **Framework**: Tailwind CSS v3.3.0
- **Design System**: See `designsystem/THEME_TOKENS.md`
- **RTL Support**: Automatic direction switching

## Building for Production

1. **Build static site**:
   ```bash
   npm run build
   npm run export
   ```

2. **Output**: `out/` directory contains static files

3. **Deploy**: Upload `out/` to your CDN/hosting provider

## Troubleshooting

### Port already in use
Change port in `package.json`:
```json
"dev": "next dev -p 3002"
```

### TypeScript errors
Run type checking:
```bash
npm run type-check
```

### Build errors
Clear Next.js cache:
```bash
rm -rf .next
npm run build
```

## Next Steps

1. Add content pages (services, about, legal)
2. Integrate analytics (Plausible)
3. Add SEO metadata
4. Configure deployment

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [next-intl Documentation](https://next-intl-docs.vercel.app/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

