# Skey Store - Full Stack E-commerce App

## Production Deployment Guide

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local development)
- Java 17+ (for Android build)
- Xcode 15+ (for iOS build on macOS)

---

## Quick Start (Production)

```bash
# 1. Clone and navigate
cd skey-store

# 2. Start all services
docker-compose -f docker-compose.prod.yml up -d

# 3. Seed database
cd backend-express && npm run seed

# 4. Access app
# Web:    http://localhost
# Admin:  http://localhost/admin
# API:    http://localhost/api
```

---

## Default Credentials

| Role | Email | Password | Access |
|------|-------|----------|--------|
| Admin | admin@skeystore.com | admin123 | Full Dashboard |
| Demo User | user@skeystore.com | user123 | Customer Features |

---

## Mobile App Build

### Android APK
```bash
cd frontend-react19

# Build web + sync to Android
npm run build
npx cap sync android

# Build APK (requires Android Studio or Gradle)
cd android
./gradlew assembleRelease

# APK output: android/app/build/outputs/apk/release/app-release.apk
```

### iOS (macOS only)
```bash
cd frontend-react19

# Build web + sync to iOS
npm run build
npx cap sync ios

# Open in Xcode
cd ios/App && xcodebuild -scheme App -destination 'generic/platform=iOS' archive
```

---

## PWA Installation

### Android Chrome
1. Open http://localhost in Chrome
2. Tap menu → "Add to Home screen"
3. App installs as native-like experience

### iOS Safari
1. Open http://localhost in Safari
2. Tap Share → "Add to Home Screen"
3. App installs with splash screen and offline support

### Windows Edge/Chrome
1. Open http://localhost
2. Click install icon in address bar
3. App runs as standalone window

---

## Features

### Customer App
- ✅ Browse 100+ products across 16 categories
- ✅ Add to cart with real-time updates
- ✅ Ethiopian Birr (ETB) currency
- ✅ Checkout with delivery tracking
- ✅ Order history and status
- ✅ Ethiopia city selector (20 cities)
- ✅ Arabic & English support
- ✅ Offline support (PWA)

### Admin Dashboard
- ✅ Real-time sales analytics
- ✅ Order management
- ✅ Product inventory
- ✅ Customer management
- ✅ Delivery partner tracking
- ✅ Revenue charts and reports

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Tailwind CSS |
| Mobile | Capacitor (Android + iOS) |
| PWA | Vite PWA Plugin + Workbox |
| Backend | Express.js + TypeORM |
| Database | PostgreSQL |
| Cache | Redis |
| Auth | JWT + Refresh Tokens |
| Deploy | Docker + Nginx |

---

## Environment Variables

### Backend (.env)
```env
NODE_ENV=production
PORT=3001
DB_HOST=postgres
DB_PORT=5432
DB_NAME=blinkit
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
```

---

## Support

For issues or questions, contact the development team.

**License**: Commercial - All rights reserved

**Version**: 1.0.0 (Production Ready)
