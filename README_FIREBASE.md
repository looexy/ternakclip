# Firebase Deployment - Quick Start

## ✅ What's Been Set Up

1. **Firebase Configuration Files**:
   - `.firebaserc` - Project configuration
   - `firebase.json` - Firebase services configuration
   - `firestore.rules` - Security rules
   - `firestore.indexes.json` - Database indexes

2. **Firebase Functions**:
   - `functions/index.js` - Main API server (Express app wrapped in Firebase Functions)
   - `functions/helpers.js` - Helper functions (wallet calculation, user management, etc.)
   - `functions/routes.js` - Additional route handlers
   - `functions/package.json` - Functions dependencies

3. **Frontend Firebase Integration**:
   - `src/lib/firebase.ts` - Firebase client SDK initialization
   - `src/lib/firebaseAuth.ts` - Firebase Authentication utilities
   - Updated `src/lib/api.ts` - API client with Firebase token support
   - Updated `src/hooks/useAuth.tsx` - Auth hook using Firebase Auth

4. **Documentation**:
   - `FIREBASE_DEPLOYMENT.md` - Complete deployment guide
   - `README_FIREBASE.md` - This file

## 🚀 Deployment Steps

### 1. Install Dependencies

```bash
# Frontend
npm install

# Firebase Functions
cd functions
npm install
cd ..
```

### 2. Configure Firebase

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Update `.firebaserc` with your project ID
3. Get Firebase config from Project Settings → General → Your apps
4. Create `.env` file (see `.env.example`)

### 3. Enable Firebase Services

- **Authentication**: Enable Email/Password provider
- **Firestore**: Create database in production mode
- **Functions**: Already configured
- **Hosting**: Already configured

### 4. Deploy

```bash
# Build frontend
npm run build

# Deploy everything
firebase deploy

# Or deploy individually:
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

## 📝 Important Notes

### Database Migration

The system now uses **Firestore** instead of in-memory storage. All data collections are:

- `users` - User accounts
- `campaigns` - Campaign data
- `submissions` - Video submissions
- `submissionProofs` - Proof uploads
- `transactions` - Financial transactions (ledger)
- `withdrawRequests` - Withdrawal requests
- `paymentMethods` - Payment methods
- `influencerProfiles` - Influencer applications
- `auditLogs` - Admin audit logs

### Authentication

- Uses **Firebase Authentication** (Email/Password)
- Tokens are managed by Firebase (no localStorage)
- User data synced to Firestore on first login

### API Endpoints

All API endpoints are now served via **Firebase Functions**:
- Production: `https://[region]-[project-id].cloudfunctions.net/api`
- Local: `/api` (proxied to `localhost:3000` for development)

### Environment Variables

Required in `.env`:
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_REGION=us-central1
```

## 🔧 Development

### Local Development with Firebase Emulators

```bash
# Install emulators
firebase init emulators

# Start emulators
firebase emulators:start

# Run frontend (will connect to emulators)
npm run dev
```

### Testing

1. Test authentication flow
2. Test API endpoints
3. Verify Firestore data creation
4. Check security rules

## 🐛 Troubleshooting

See `FIREBASE_DEPLOYMENT.md` for detailed troubleshooting guide.

## 📚 Next Steps

1. Set up initial admin user in Firestore
2. Configure custom domain (optional)
3. Set up monitoring and alerts
4. Configure backup strategy
5. Review and adjust security rules


