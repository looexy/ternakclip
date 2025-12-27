# Vercel Deployment Guide

## Quick Start

1. **Install Vercel CLI** (optional, for local testing):
   ```sh
   npm i -g vercel
   ```

2. **Deploy via Vercel Dashboard** (Recommended):
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your Git repository
   - Vercel will auto-detect Vite
   - Click "Deploy"

3. **Deploy via CLI**:
   ```sh
   vercel
   ```

## Project Configuration

### Build Settings
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### API Routes

The API routes are in the `api/` folder and will be automatically deployed as serverless functions:

- `/api/health` → `api/health.js`
- `/api/campaigns` → `api/campaigns.js`
- `/api/user` → `api/user.js`

### Environment Variables

Add environment variables in Vercel Dashboard:
1. Go to Project Settings → Environment Variables
2. Add variables like:
   - `VITE_API_URL` (optional, defaults to `/api`)

## Troubleshooting

### Build Fails
- Check that all dependencies are in `package.json`
- Ensure Node.js version is 18+ (set in Vercel settings)

### API Routes Not Working
- Verify files are in `api/` folder
- Check that routes export a default function handler
- Review Vercel function logs in dashboard

### Frontend Not Loading
- Check that `dist` folder is being generated
- Verify `vercel.json` configuration
- Check browser console for errors

## Local Testing with Vercel

Test the Vercel build locally:
```sh
vercel dev
```

This will:
- Build your project
- Run serverless functions locally
- Simulate Vercel environment

## Production Deployment

After initial deployment:
- Every push to `main` branch auto-deploys
- Preview deployments for pull requests
- Custom domains can be added in project settings


