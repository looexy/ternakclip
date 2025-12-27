# Local Development Setup Guide

This guide will help you run ClipFlow Hub locally with all features working, including the database.

## Prerequisites

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Firebase Account** (for authentication) - [Sign up here](https://firebase.google.com)

## Quick Start (5 minutes)

### Step 1: Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
npm run install:backend
```

### Step 2: Set Up Firebase (Required for Authentication)

The application uses Firebase for authentication. You need to set up a Firebase project:

1. **Create a Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Click "Add project"
   - Enter project name (e.g., "clipflow-hub-dev")
   - Follow the setup wizard

2. **Enable Authentication**:
   - Go to Firebase Console → Authentication
   - Click "Get Started"
   - Enable **Email/Password** provider

3. **Get Firebase Configuration**:
   - Go to Firebase Console → Project Settings → General
   - Scroll to "Your apps" section
   - Click the web icon (</>) to create a web app
   - Copy the config values

4. **Create `.env` file** in the root directory:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
```

**Replace the values** with your actual Firebase config values.

### Step 3: Start the Backend Server

Open a terminal and run:

```bash
npm run dev:backend
```

The backend will start on `http://localhost:3000`

You should see:
```
Server is running on http://localhost:3000
```

### Step 4: Start the Frontend Development Server

Open a **new terminal** (keep the backend running) and run:

```bash
npm run dev
```

The frontend will start on `http://localhost:8080`

You should see:
```
VITE v7.x.x  ready in xxx ms

➜  Local:   http://localhost:8080/
➜  Network: use --host to expose
```

### Step 5: Access the Application

Open your browser and go to:
```
http://localhost:8080
```

## Default Test Accounts

**IMPORTANT**: Since we're using Firebase Authentication, you need to create these accounts in Firebase Console first:

### Step 1: Create Admin Account in Firebase

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project "ternak-klip"
3. Go to **Authentication** → **Users**
4. Click **"Add user"**
5. Enter:
   - **Email**: `admin@clipflow.com`
   - **Password**: `admin123`
6. Click **"Add user"**

### Step 2: Create Influencer Account in Firebase (Optional)

1. In Firebase Console → Authentication → Users
2. Click **"Add user"**
3. Enter:
   - **Email**: `influencer@clipflow.com`
   - **Password**: `influencer123`
4. Click **"Add user"**

### Step 3: Login with Test Accounts

After creating accounts in Firebase, you can login:

**Admin Account**
- **Email**: `admin@clipflow.com`
- **Password**: `admin123`
- **Role**: Admin (automatically assigned by backend)
- **Access**: Full admin dashboard

**Influencer Account**
- **Email**: `influencer@clipflow.com`
- **Password**: `influencer123`
- **Role**: Influencer (automatically assigned by backend)
- **Budget**: 10,000 (automatically set by backend)

### Create Your Own Account
You can register a new account through the UI. The first account you create will need to:
1. Choose a role (Clipper or Influencer)
2. If Influencer: Complete onboarding and wait for admin approval

## Database Information

**Important**: The backend uses **in-memory storage** (arrays in memory) for local development. This means:

- ✅ **No database setup required** - Everything works out of the box
- ⚠️ **Data is reset** when you restart the backend server
- ✅ **Perfect for testing** - No need to configure databases
- ✅ **All features work** - Campaigns, submissions, transactions, etc.

For production, you would need to connect to a real database (Firestore, MongoDB, PostgreSQL, etc.), but for local testing, the in-memory storage is sufficient.

## Testing Features

### 1. Authentication
- Register a new account
- Login with default accounts
- Test role-based access

### 2. Admin Features
- Login as `admin@clipflow.com` / `admin123`
- Access Admin Dashboard
- Manage users, campaigns, submissions
- Review influencer applications
- Approve/reject withdrawals

### 3. Influencer Features
- Login as `influencer@clipflow.com` / `influencer123`
- Create campaigns
- View campaign performance
- Manage submissions
- Top up budget

### 4. Clipper Features
- Register as a clipper
- Browse marketplace campaigns
- Submit clips
- Track earnings
- Request withdrawals

## Troubleshooting

### Backend Not Starting

**Error**: `Port 3000 already in use`
- Solution: Stop any other application using port 3000, or change the port in `backend/server.js`

**Error**: `Cannot find module`
- Solution: Run `npm run install:backend` again

### Frontend Not Starting

**Error**: `Port 8080 already in use`
- Solution: Stop any other application using port 8080, or change the port in `vite.config.ts`

**Error**: `Firebase not initialized`
- Solution: Make sure you created the `.env` file with Firebase config values

### Authentication Issues

**Error**: `Firebase: Error (auth/invalid-api-key)`
- Solution: Check your `.env` file - make sure Firebase config values are correct

**Error**: `User not found` after login
- Solution: The backend creates users automatically. Try registering a new account first.

### API Connection Issues

**Error**: `Backend server is not running`
- Solution: Make sure the backend is running on port 3000 (`npm run dev:backend`)

**Error**: `NetworkError` or `Failed to fetch`
- Solution: 
  1. Check that backend is running on `http://localhost:3000`
  2. Check that frontend is running on `http://localhost:8080`
  3. Check browser console for CORS errors

### Data Not Persisting

**Note**: This is expected! The backend uses in-memory storage, so:
- Data is lost when you restart the backend
- This is normal for local development
- For production, you would use a real database

## Development Workflow

1. **Start Backend** (Terminal 1):
   ```bash
   npm run dev:backend
   ```

2. **Start Frontend** (Terminal 2):
   ```bash
   npm run dev
   ```

3. **Make Changes**:
   - Frontend changes: Hot reload automatically
   - Backend changes: Server restarts automatically (with `--watch`)

4. **Test Features**:
   - Open `http://localhost:8080`
   - Test all features
   - Check browser console for errors
   - Check backend terminal for API logs

## Project Structure

```
clipflow-hub/
├── backend/          # Express server (port 3000)
│   ├── server.js     # Main server file (in-memory storage)
│   └── package.json
├── src/              # React frontend
│   ├── pages/        # Page components
│   ├── components/   # Reusable components
│   └── lib/          # Utilities (API, Firebase, etc.)
├── .env              # Environment variables (create this)
└── package.json      # Frontend dependencies
```

## Next Steps

Once everything is running:

1. ✅ Test user registration and login
2. ✅ Test creating campaigns (as influencer)
3. ✅ Test submitting clips (as clipper)
4. ✅ Test admin features
5. ✅ Test wallet and transactions
6. ✅ Test withdrawal requests

## Need Help?

- Check the browser console for frontend errors
- Check the backend terminal for API errors
- Verify Firebase configuration in `.env`
- Make sure both servers are running

## Production Deployment

For production deployment, you'll need to:
- Set up a real database (Firestore, MongoDB, etc.)
- Configure environment variables in your hosting platform
- Set up Firebase Authentication
- Deploy backend to a server or serverless functions
- Deploy frontend to a hosting service

See `FIREBASE_DEPLOYMENT.md` for Firebase deployment instructions.

