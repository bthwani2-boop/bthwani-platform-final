# Quick Start Guide - Web App (app.bthwani.com)

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm or yarn
- Git

## Installation

1. **Navigate to webapp directory**:
   ```bash
   cd web/webapp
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
   - Arabic (default): http://localhost:3002/ar
   - English: http://localhost:3002/en

## Available Scripts

- `npm run dev` - Start development server (port 3002)
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
web/webapp/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── [locale]/     # Localized routes
│   │   ├── layout.tsx   # Root layout
│   │   └── page.tsx     # Root redirect
│   ├── components/       # React components
│   │   └── Header.tsx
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

## State Management

- **Client State**: Zustand v4.4.7
- **API Client**: Axios with interceptors

## API Integration

- **Base URL**: Configured in `.env.local`
- **Authentication**: JWT (HttpOnly cookies)
- **Idempotency**: Required on POST/PATCH
- **CSRF**: Token required for unsafe operations

## Building for Production

1. **Build application**:
   ```bash
   npm run build
   ```

2. **Start production server**:
   ```bash
   npm run start
   ```

3. **Deploy**: Use Node.js hosting (Vercel, Render, etc.)

## Troubleshooting

### Port already in use
Change port in `package.json`:
```json
"dev": "next dev -p 3003"
```

### TypeScript errors
Run type checking:
```bash
npm run type-check
```

### API connection errors
Check `.env.local` configuration:
- `NEXT_PUBLIC_API_BASE_URL` should point to `https://api.bthwani.com/api`

### Authentication errors
- Ensure JWT tokens are being set correctly
- Check CSRF token configuration
- Verify API endpoints

## Next Steps

1. Implement service pages (DSH, KNZ, AMN, etc.)
2. Add authentication flow
3. Integrate API services
4. Add PWA features (manifest, service worker)
5. Configure deployment

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [next-intl Documentation](https://next-intl-docs.vercel.app/)
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

