# Firebase Deployment Guide for ClipFlow Hub

This guide will help you deploy ClipFlow Hub to Firebase (Hosting, Functions, Firestore, and Authentication).

## Prerequisites

1. **Node.js 20+** installed
2. **Firebase CLI** installed globally:
   ```bash
   npm install -g firebase-tools
   ```
3. **Firebase Account** - Create one at [firebase.google.com](https://firebase.google.com)

## Step 1: Initialize Firebase Project

1. **Login to Firebase**:
   ```bash
   firebase login
   ```

2. **Create a Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Click "Add project"
   - Enter project name (e.g., "clipflow-hub")
   - Follow the setup wizard

3. **Initialize Firebase in your project**:
   ```bash
   firebase init
   ```
   
   Select:
   - ✅ **Firestore**: Configure security rules and indexes
   - ✅ **Functions**: Configure a Cloud Functions directory
   - ✅ **Hosting**: Configure files for Firebase Hosting

4. **Update `.firebaserc`**:
   ```json
   {
     "projects": {
       "default": "your-project-id"
     }
   }
   ```

## Step 2: Configure Firebase Services

### 2.1 Enable Authentication

1. Go to Firebase Console → Authentication
2. Click "Get Started"
3. Enable **Email/Password** provider
4. (Optional) Enable **Google** sign-in

### 2.2 Create Firestore Database

1. Go to Firebase Console → Firestore Database
2. Click "Create database"
3. Start in **production mode** (we'll deploy rules later)
4. Choose a location (preferably close to your users)

### 2.3 Deploy Firestore Rules & Indexes

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

## Step 3: Configure Environment Variables

### 3.1 Frontend Environment Variables

Create `.env` file in the root directory:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
```

**To get these values:**
1. Go to Firebase Console → Project Settings → General
2. Scroll to "Your apps" section
3. Click the web icon (</>) to create a web app
4. Copy the config values

### 3.2 Firebase Functions Environment Variables

```bash
cd functions
firebase functions:config:set \
  firebase.project_id="your-project-id"
```

Or set in Firebase Console → Functions → Configuration

## Step 4: Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install Firebase Functions dependencies
cd functions
npm install
cd ..
```

## Step 5: Build Frontend

```bash
npm run build
```

This creates the `dist` folder for Firebase Hosting.

## Step 6: Deploy to Firebase

### Deploy Everything:

```bash
firebase deploy
```

### Deploy Individual Services:

```bash
# Deploy only hosting
firebase deploy --only hosting

# Deploy only functions
firebase deploy --only functions

# Deploy only firestore rules
firebase deploy --only firestore:rules

# Deploy only firestore indexes
firebase deploy --only firestore:indexes
```

## Step 7: Setup Initial Admin User

After deployment, you need to create an admin user manually:

1. **Create user via Firebase Console**:
   - Go to Authentication → Users
   - Click "Add user"
   - Enter email and password

2. **Set admin role in Firestore**:
   - Go to Firestore Database
   - Create document in `users` collection with ID = user's UID
   - Add fields:
     ```json
     {
       "email": "admin@example.com",
       "name": "Admin User",
       "role": "admin",
       "status": "active",
       "verified": true,
       "influencerStatus": "NOT_APPLIED",
       "createdAt": [timestamp]
     }
     ```

## Step 8: Update Frontend API Configuration

The frontend should automatically use Firebase Functions API when deployed. The API base URL will be:
```
https://your-region-your-project.cloudfunctions.net/api
```

Update `src/lib/api.ts` if needed to handle both local and production environments.

## Step 9: Verify Deployment

1. **Check Hosting URL**: 
   - Your app should be live at: `https://your-project.web.app`
   - Or custom domain if configured

2. **Test Authentication**:
   - Try registering a new user
   - Check Firebase Console → Authentication to see the user

3. **Test API Endpoints**:
   - Check Firebase Console → Functions to see deployed functions
   - Test endpoints using Postman or browser

4. **Check Firestore**:
   - Verify data is being created in Firestore collections

## Troubleshooting

### Build Errors

- **"Module not found"**: Run `npm install` in both root and `functions` directory
- **"Firebase not initialized"**: Run `firebase init` again

### Runtime Errors

- **"Permission denied"**: Check Firestore security rules
- **"Function timeout"**: Increase timeout in `functions/index.js`:
  ```javascript
  export const api = onRequest({ 
    cors: true,
    timeoutSeconds: 540,
    memory: '1GiB'
  }, app);
  ```

### Authentication Issues

- **"User not found"**: Ensure user document exists in Firestore `users` collection
- **"Invalid token"**: Check Firebase Auth configuration

### Firestore Rules Issues

- Test rules in Firebase Console → Firestore → Rules → Rules Playground
- Check function logs: `firebase functions:log`

## Production Checklist

- [ ] Environment variables configured
- [ ] Firestore rules deployed
- [ ] Firestore indexes deployed
- [ ] Admin user created
- [ ] Authentication enabled
- [ ] Functions deployed successfully
- [ ] Hosting deployed successfully
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active (automatic with Firebase)
- [ ] Monitoring enabled (Firebase Console)

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Functions Documentation](https://firebase.google.com/docs/functions)
- [Firebase Hosting Documentation](https://firebase.google.com/docs/hosting)

## Support

For issues or questions:
1. Check Firebase Console logs
2. Review Firestore security rules
3. Check function logs: `firebase functions:log`
4. Verify environment variables are set correctly


