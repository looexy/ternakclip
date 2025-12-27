# Fix: GitHub Workflow Service Account Error

## Problem
```
Error: Service account projects/ternak-klip/serviceAccounts/github-action-xxx@ternak-klip.iam.gserviceaccount.com does not exist.
```

## Quick Fix: Skip GitHub Workflow Setup

**Option 1: Cancel and Restart (Recommended)**

1. **Press `Ctrl+C` to cancel the current init process**

2. **Delete the partially created files** (if any):
   ```bash
   # Check if .github folder was created
   # If yes, you can delete it: rm -rf .github
   ```

3. **Restart Firebase Init**:
   ```bash
   firebase init
   ```

4. **When asked "Set up automatic builds and deploys with GitHub?"**:
   - Choose **No** (press N or just Enter)

5. **Complete the rest of the setup**

## Option 2: Fix Firebase Project Permissions

If you want to use GitHub Actions, you need to:

1. **Enable Required APIs**:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Select your project `ternak-klip`
   - Go to "APIs & Services" → "Library"
   - Enable:
     - Cloud Resource Manager API
     - Identity and Access Management (IAM) API
     - Service Usage API

2. **Check Billing**:
   - Some Firebase features require billing to be enabled
   - Go to Firebase Console → Project Settings → Usage and billing

3. **Check Permissions**:
   - Make sure your account has "Owner" or "Editor" role
   - Go to IAM & Admin → IAM in Google Cloud Console

4. **Retry the init**:
   ```bash
   firebase init
   ```

## Option 3: Manual GitHub Actions Setup (Later)

You can set up GitHub Actions manually after deployment:

1. **Deploy manually first**:
   ```bash
   npm run build
   firebase deploy
   ```

2. **Set up GitHub Actions later** using the workflow file in `.github/workflows/`

## Recommended Approach

**For now, skip GitHub workflow setup** and deploy manually:

```bash
# Cancel current process (Ctrl+C)
# Then restart:
firebase init

# When asked about GitHub, choose No
# Complete the rest of setup
# Then deploy manually:
npm run build
firebase deploy
```

You can always add GitHub Actions later when everything else is working!

