# Debugging Blank Page Issue

If you're seeing a blank page, follow these steps:

## 1. Check Browser Console
Open Developer Tools (F12) and check the Console tab for errors.

## 2. Check Network Tab
See if any requests are failing (especially `/api/auth/me`)

## 3. Common Issues:

### Issue: Backend not running
**Solution:** Start the backend server:
```bash
npm run dev:backend
```

### Issue: CORS errors
**Solution:** Make sure backend is running on port 3000

### Issue: JavaScript errors
**Solution:** Check console for specific error messages

## 4. Test Minimal Version

Temporarily replace `src/App.tsx` with this to test:

```tsx
const App = () => (
  <div style={{ padding: '20px', color: 'white', background: 'black' }}>
    <h1>App is Working!</h1>
  </div>
);

export default App;
```

If this shows, the issue is in the component tree. If still blank, it's a build/import issue.

## 5. Check Build

Run:
```bash
npm run build
```

Check for build errors.

