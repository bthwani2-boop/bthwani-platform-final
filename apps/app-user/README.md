# BThwani User Mobile Application (APP-USER)

React Native mobile application for BThwani platform end-users.

## 📱 Overview

The APP-USER is the primary customer-facing mobile application that provides access to all BThwani platform services:

- **DSH** - Delivery & Shopping (22 screens)
- **KNZ** - Marketplace (17 screens)
- **AMN** - Safe Taxi (6 screens)
- **WLT** - Wallet & Ledger (4 screens)
- **ARB** - Escrow & Bookings (5 screens)
- **KWD** - Jobs Platform (3 screens)
- **MRF** - Lost & Found (6 screens)
- **ESF** - Blood Donation (4 screens)
- **SND** - On-demand Services (2 screens)
- **AUTH** - Authentication (2 screens)
- **NOTIFICATIONS** - Notifications (2 screens)
- **PROFILE** - Profile Management (4 screens)
- **ONBOARDING** - Onboarding & Splash (2 screens)

**Total: 78 screens** ✅

## 🏗️ Architecture

- **Framework**: React Native 0.72.7
- **Language**: TypeScript
- **State Management**: Zustand
- **Navigation**: React Navigation v6+ (Native Stack + Bottom Tabs)
- **API Client**: Axios with interceptors
- **Internationalization**: i18next (Arabic/English)
- **Storage**: AsyncStorage

## 📁 Project Structure

```
apps/app-user/
├── src/
│   ├── constants/        # API endpoints, constants
│   ├── locales/          # i18n translations (ar.json, en.json)
│   ├── navigation/       # Navigation setup
│   │   ├── RootNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   ├── MainNavigator.tsx
│   │   ├── ProfileNavigator.tsx
│   │   ├── NotificationsNavigator.tsx
│   │   └── [9 Service Navigators]
│   ├── screens/          # Screen components
│   │   ├── onboarding/  # Splash, Onboarding
│   │   ├── auth/         # Login, Verify
│   │   ├── home/         # Home screen
│   │   ├── orders/       # Orders list
│   │   ├── wallet/       # Wallet screens
│   │   ├── profile/      # Profile screens
│   │   ├── notifications/ # Notification screens
│   │   └── [9 Service Screen Directories]
│   ├── services/         # API services
│   │   ├── api/          # API client
│   │   └── [9 Service Classes]
│   ├── store/            # Zustand stores
│   │   ├── authStore.ts
│   │   ├── appStore.ts
│   │   └── [9 Service Stores]
│   ├── types/            # TypeScript types
│   │   ├── index.ts      # Common types
│   │   └── [9 Service Type Files]
│   └── utils/            # Utilities (i18n, validation)
├── App.tsx               # Root component
├── index.js              # Entry point
├── package.json
├── tsconfig.json
└── babel.config.js
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- React Native development environment
- iOS: Xcode (for macOS)
- Android: Android Studio

### Installation

```bash
# Navigate to app directory
cd apps/app-user

# Install dependencies
npm install

# For iOS
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## 📱 Features Implemented

### ✅ Core Infrastructure
- [x] React Native setup with TypeScript
- [x] Navigation (React Navigation)
- [x] State Management (Zustand)
- [x] API Client with interceptors
- [x] Internationalization (i18next)
- [x] Authentication flow
- [x] Splash & Onboarding flow

### ✅ Authentication
- [x] Login Screen
- [x] Verification Screen
- [x] Auth Store with token management

### ✅ Onboarding
- [x] Splash Screen
- [x] Onboarding Screen (4 pages)

### ✅ Main Screens
- [x] Home Screen (Service Discovery)
- [x] Orders Screen
- [x] Wallet Screen
- [x] Notifications Screen
- [x] Profile Screen

### ✅ Profile Management
- [x] Profile Screen
- [x] Settings Screen
- [x] Addresses Screen
- [x] Support Screen

### ✅ Notifications
- [x] Notifications List Screen
- [x] Notification Details Screen

### ✅ Service Modules (All Complete)
- [x] DSH Module (22 screens)
- [x] KNZ Module (17 screens)
- [x] WLT Module (4 screens)
- [x] AMN Module (6 screens)
- [x] ARB Module (5 screens)
- [x] KWD Module (3 screens)
- [x] MRF Module (6 screens)
- [x] ESF Module (4 screens)
- [x] SND Module (2 screens)

## 🔧 Configuration

### API Configuration

The API base URL is configured in `src/constants/api.ts`:

```typescript
export const API_BASE_URL = __DEV__
  ? 'http://localhost:3000/api'
  : 'https://api.bthwani.com/api';
```

### Environment Variables

For production, set environment variables in `.env`:

```env
API_BASE_URL=https://api.bthwani.com/api
```

## 🧭 Navigation Flow

```
Splash
  ↓
Onboarding (first time only)
  ↓
Auth (if not authenticated)
  ├── Login
  └── Verify
  ↓
Main (if authenticated)
  ├── Home Tab
  ├── Orders Tab
  ├── Wallet Tab
  ├── Notifications Tab
  └── Profile Tab
  ↓
Service Navigators (from Home or deep links)
  ├── Dsh Navigator
  ├── Knz Navigator
  ├── Amn Navigator
  ├── Arb Navigator
  ├── Kwd Navigator
  ├── Mrf Navigator
  ├── Esf Navigator
  └── Snd Navigator
```

## 📚 Key Components

### Navigation
- **RootNavigator**: Main navigation container with Splash, Onboarding, Auth, and Main flows
- **MainNavigator**: Bottom tab navigator for core screens
- **Service Navigators**: Stack navigators for each service module
- **ProfileNavigator**: Stack navigator for profile management
- **NotificationsNavigator**: Stack navigator for notifications

### State Management
- **authStore**: Authentication state and token management
- **appStore**: Global app state and service availability
- **Service Stores**: Zustand stores for each service module

### API Integration
- **apiClient**: Axios-based API client with:
  - Automatic token injection
  - Idempotency key generation
  - Error handling (401 auto-logout)
  - Request/response interceptors

## 🌐 Internationalization

The app supports Arabic (RTL) and English:
- Default language: Arabic
- Language switching: Available in Settings
- All UI text is translatable via i18next

## 🎨 UI/UX Features

- **RTL Support**: Full right-to-left support for Arabic
- **Loading States**: Loading spinners for async operations
- **Error Handling**: Error views with retry functionality
- **Empty States**: Empty state components for lists
- **Pull to Refresh**: Refresh functionality on list screens
- **Real-time Updates**: Auto-refresh for tracking and chat screens

## 📦 Dependencies

### Core
- `react`: 18.2.0
- `react-native`: 0.72.7
- `typescript`: ^5.3.3

### Navigation
- `@react-navigation/native`: ^6.1.9
- `@react-navigation/native-stack`: ^6.9.17
- `@react-navigation/bottom-tabs`: ^6.5.11

### State Management
- `zustand`: ^4.4.7

### API & Storage
- `axios`: ^1.6.2
- `@react-native-async-storage/async-storage`: ^1.21.0

### Internationalization
- `i18next`: ^23.7.6
- `react-i18next`: ^13.5.0

## 🧪 Testing

```bash
# Run tests
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

## 📝 Development Guidelines

1. **Type Safety**: All components use TypeScript with strict type checking
2. **State Management**: Use Zustand stores for state management
3. **Navigation**: Use typed navigation from `@react-navigation/native`
4. **API Calls**: Use service classes, not direct API calls
5. **Internationalization**: Use `useTranslation` hook for all text
6. **Error Handling**: Always handle errors and show user-friendly messages
7. **Loading States**: Show loading indicators for async operations

## 🚀 Build & Deploy

### Development Build
```bash
npm run android  # Android
npm run ios      # iOS
```

### Production Build
```bash
# Android
cd android && ./gradlew assembleRelease

# iOS
cd ios && xcodebuild -workspace App.xcworkspace -scheme App -configuration Release
```

## 📄 License

Copyright © 2024 BThwani Platform. All rights reserved.

---

**Status**: ✅ **100% Complete** - All 78 screens implemented and integrated!

**Last Updated**: 2024-12-19
