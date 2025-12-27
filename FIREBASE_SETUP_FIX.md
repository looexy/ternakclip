# Fix: Firebase Init Error

## Problem
You're getting this error:
```
Error: Failed to get Firebase project your-project-id. Please make sure the project exists
```

This happens because `.firebaserc` contains a placeholder value.

## Solution

### Option 1: Let Firebase Init Create the Project (Recommended)

1. **Delete or clear `.firebaserc`** (I've already cleared it for you)

2. **Create a Firebase Project First**:
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Click "Add project" or "Create a project"
   - Enter project name (e.g., "clipflow-hub")
   - Follow the setup wizard
   - **Note your Project ID** (shown in the project settings)

3. **Run Firebase Init Again**:
   ```bash
   firebase init
   ```

4. **When prompted "Please select an option"**:
   - Choose **"Use an existing project"**
   - Select your project from the list

5. **Select Features**:
   - ✅ **Firestore**: Configure security rules and indexes files
   - ✅ **Functions**: Configure a Cloud Functions directory  
   - ✅ **Hosting**: Configure files for Firebase Hosting
   - Press Space to select, Enter to confirm

6. **Follow the prompts**:
   - For Firestore: Use existing `firestore.rules` and `firestore.indexes.json`
   - For Functions: Use existing `functions` directory
   - For Hosting: Use `dist` as public directory

### Option 2: Manually Update .firebaserc

If you already have a Firebase project:

1. **Get your Project ID**:
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Select your project
   - Go to Project Settings (gear icon)
   - Copy the "Project ID"

2. **Update `.firebaserc`**:
   ```json
   {
     "projects": {
       "default": "your-actual-project-id"
     }
   }
   ```

3. **Run Firebase Init**:
   ```bash
   firebase init
   ```

## Quick Fix Commands

```bash
# 1. Make sure you're logged in
firebase login

# 2. List your projects (to see available project IDs)
firebase projects:list

# 3. Use a specific project
firebase use your-project-id

# 4. Or initialize and select from list
firebase init
```

## After Fix

Once `firebase init` completes successfully, you should see:
- ✅ `.firebaserc` updated with your project ID
- ✅ `firebase.json` configured
- ✅ Firestore rules and indexes ready
- ✅ Functions directory ready
- ✅ Hosting configured

Then you can proceed with deployment:
```bash
npm run build
firebase deploy
```

