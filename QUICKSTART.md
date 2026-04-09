# Quick Start Guide

Get SendDI up and running in 5 minutes!

## 1️⃣ Install Dependencies

```bash
pnpm install
```

## 2️⃣ Setup Firebase

### Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project**
3. Name it `senddi` (or any name you prefer)
4. Disable Google Analytics (optional)
5. Click **Create project**

### Enable Firestore

1. In Firebase Console, click **Firestore Database** in the left menu
2. Click **Create database**
3. Select **Start in test mode**
4. Choose a location
5. Click **Enable**

### Get Firebase Config

1. Click the gear icon ⚙️ next to "Project Overview"
2. Select **Project settings**
3. Scroll down to **Your apps**
4. Click the web icon `</>` to add a web app
5. Register the app with name "SendDI Web"
6. Copy the `firebaseConfig` values

## 3️⃣ Configure Environment

Create `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and paste your Firebase config:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=senddi.web.app
VITE_FIREBASE_PROJECT_ID=senddi
VITE_FIREBASE_STORAGE_BUCKET=senddi.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_FIREBASE_MEASUREMENT_ID=G-XYZ123
```

## 4️⃣ Deploy Firestore Rules

```bash
# Install Firebase CLI (if not installed)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy rules
firebase deploy --only firestore:rules
```

## 5️⃣ Run the App

```bash
pnpm dev
```

The app will open at `http://localhost:3000`

## 6️⃣ Test It!

### Test on Same Machine

1. Open two browser windows/tabs
2. In Tab 1: Go to `/send`, select a file
3. Copy the 6-digit code
4. In Tab 2: Go to `/receive`, paste the code
5. Watch the magic happen! ✨

### Test on Different Devices

1. Deploy to Firebase (see DEPLOYMENT.md)
2. Open app on Device 1 (sender)
3. Open app on Device 2 (receiver)
4. Share the code and transfer files!

## 🎉 That's It!

You now have a working P2P file sharing app!

## Next Steps

- 📱 Install as PWA on your phone
- 🚀 Deploy to production: `pnpm deploy`
- 🎨 Customize the UI in `src/components/`
- 🔧 Modify WebRTC config in `src/services/webrtc.ts`
- 📊 Monitor usage in Firebase Console

## Common Issues

### "Firebase not configured" error
- Make sure `.env` file exists and has all required variables
- Restart the dev server after creating `.env`

### "Permission denied" in Firestore
- Deploy the rules: `firebase deploy --only firestore:rules`
- Check Firestore rules in Firebase Console

### WebRTC connection fails
- Both devices must be online simultaneously
- Try on the same network first
- Check browser console for errors
- Some firewalls may block P2P connections

### Port 3000 already in use
```bash
# Edit vite.config.ts and change the port
server: {
  port: 3001,  // Change to available port
  open: true
}
```

## Need Help?

- 📖 Read the full README.md
- 🚀 See DEPLOYMENT.md for production setup
- 🔍 Check browser console for errors
- 📊 Check Firebase Console logs

---

Happy file sharing! 📦✨
