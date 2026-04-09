# Deployment Guide

This guide will help you deploy SendDI to `http://senddi.web.app/`

## Prerequisites

1. **Firebase CLI** - Install globally:
   ```bash
   npm install -g firebase-tools
   ```

2. **Firebase Project** - Create at [Firebase Console](https://console.firebase.google.com/)

## Step-by-Step Deployment

### 1. Login to Firebase

```bash
firebase login
```

### 2. Initialize Firebase (if not already done)

```bash
firebase init
```

Select:
- Hosting: Configure files for Firebase Hosting
- Firestore: Configure security rules

When prompted:
- Use an existing project: Select your `senddi` project
- Public directory: `dist`
- Configure as single-page app: Yes
- File `firestore.rules` already exists, don't overwrite

### 3. Setup Environment Variables

Create `.env` file with your Firebase config:

```env
VITE_FIREBASE_API_KEY=your_actual_api_key
VITE_FIREBASE_AUTH_DOMAIN=senddi.web.app
VITE_FIREBASE_PROJECT_ID=senddi
VITE_FIREBASE_STORAGE_BUCKET=senddi.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

**Get these values from:**
1. Go to Firebase Console
2. Select your project
3. Click the gear icon ⚙️ > Project settings
4. Scroll to "Your apps" section
5. Click "Add app" > Web (</>)
6. Copy the config values

### 4. Enable Firestore Database

1. Go to Firebase Console
2. Navigate to **Firestore Database**
3. Click **Create database**
4. Start in **test mode** (we'll deploy rules next)
5. Choose a location closest to your users
6. Click **Enable**

### 5. Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
```

This applies the security rules from `firestore.rules`

### 6. Build the Application

```bash
pnpm build
```

This creates the `dist/` folder with optimized production files.

### 7. Deploy to Firebase Hosting

```bash
firebase deploy --only hosting
```

Your app will be live at: `http://senddi.web.app/`

### 8. (Optional) Set Custom Domain

1. Go to Firebase Console > Hosting
2. Click **Add custom domain**
3. Follow the instructions to verify domain ownership
4. Update DNS records as instructed

## Firebase Configuration Details

### Firestore Indexes

If you encounter errors about missing indexes, Firebase will provide a link in the console to create them automatically.

### Firestore TTL (Time-To-Live)

For automatic cleanup of old sessions, you can set up TTL policy:

1. Go to Firebase Console > Firestore
2. Click on the `sessions` collection
3. Click **TTL policies** tab
4. Create policy on `expiresAt` field
5. Set to delete documents after expiration

## Testing Before Deployment

### Local Development

```bash
pnpm dev
```

Test at `http://localhost:3000`

### Preview Production Build

```bash
pnpm build
pnpm preview
```

### Firebase Local Emulator (Optional)

```bash
firebase emulators:start
```

## Post-Deployment Checklist

- [ ] App loads at `http://senddi.web.app/`
- [ ] Can create a session and get 6-digit code
- [ ] Can join a session with code
- [ ] P2P file transfer works
- [ ] PWA can be installed on mobile
- [ ] All routes work (refresh on `/send`, `/receive`)
- [ ] Error handling works properly
- [ ] Mobile responsive design looks good

## Troubleshooting

### Build Fails

Check for TypeScript errors:
```bash
pnpm tsc --noEmit
```

### Firestore Permission Denied

Verify rules are deployed:
```bash
firebase deploy --only firestore:rules
```

### WebRTC Connection Fails

- Both devices must be online
- Check browser console for ICE candidate errors
- Firewall/NAT may block P2P (STUN servers are configured)
- Test on same network first

### PWA Not Working

- Ensure `manifest.json` is accessible at `/manifest.json`
- Check service worker registration in browser DevTools
- Clear browser cache and reload

### Environment Variables Not Loading

- Vite only exposes variables prefixed with `VITE_`
- Restart dev server after changing `.env`
- Variables are embedded at build time

## Continuous Deployment (Optional)

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Firebase
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm build
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: senddi
```

## Monitoring

### Firebase Analytics

Enable in Firebase Console to track:
- Active users
- Page views
- Transfer success rate
- Error rates

### Firebase Crashlytics

For error tracking and monitoring.

## Scaling Considerations

### Firestore Usage

- Sessions auto-expire after 24 hours
- Monitor Firestore read/write operations
- Set up billing alerts

### WebRTC

- STUN servers are free (Google's public servers)
- For production at scale, consider TURN servers
- Monitor bandwidth usage

## Security Best Practices

- ✅ Keep `.env` file private (in `.gitignore`)
- ✅ Firestore rules restrict unauthorized access
- ✅ WebRTC provides end-to-end encryption
- ✅ Sessions expire automatically
- ✅ No sensitive data in client code
- ✅ HTTPS enforced by Firebase Hosting

## Support & Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [WebRTC Documentation](https://webrtc.org/)
- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)

---

**Your app is now live at: `http://senddi.web.app/`** 🎉
