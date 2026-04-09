# SendDI - P2P File Sharing

A modern, peer-to-peer file sharing application built with WebRTC, enabling direct device-to-device file transfers without uploading files to any server.

## Features

- 🔒 **End-to-End Encrypted** - WebRTC ensures all transfers are encrypted
- ⚡ **Lightning Fast** - Direct P2P connection for maximum speed
- 🎯 **Simple to Use** - Just share a 6-digit code
- 📦 **No File Size Limits** - Transfer files of any size
- 🌐 **Cross-Platform** - Works on any modern browser
- 📱 **PWA Support** - Install on mobile or desktop
- 🔐 **Privacy First** - Files never touch the server

## How It Works

1. **Sender** selects a file and gets a 6-digit code
2. **Receiver** enters the code to connect
3. Files transfer directly between devices via WebRTC DataChannels
4. Server only handles connection setup (signaling), never sees file data

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **P2P**: WebRTC DataChannels
- **Signaling**: Firebase Firestore
- **State Management**: Zustand
- **PWA**: vite-plugin-pwa
- **Deployment**: Firebase Hosting

## Prerequisites

- Node.js 18+ and pnpm
- Firebase project (for Firestore and Hosting)

## Setup

### 1. Clone and Install

```bash
pnpm install
```

### 2. Firebase Configuration

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database
3. Get your Firebase config from Project Settings
4. Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

5. Fill in your Firebase credentials in `.env`

### 3. Firestore Setup

Deploy the Firestore rules:

```bash
firebase deploy --only firestore:rules
```

### 4. Run Development Server

```bash
pnpm dev
```

The app will open at `http://localhost:3000`

### 5. Build for Production

```bash
pnpm build
```

### 6. Deploy to Firebase Hosting

```bash
pnpm deploy
```

Or manually:

```bash
pnpm build
firebase deploy --only hosting
```

## Project Structure

```
senddi/
├── src/
│   ├── components/
│   │   └── UI/              # Reusable UI components
│   ├── config/              # Firebase configuration
│   ├── routes/              # Page components
│   ├── services/            # Business logic
│   │   ├── signaling.ts     # Firestore signaling
│   │   ├── webrtc.ts        # WebRTC peer connection
│   │   └── fileTransfer.ts  # File chunking logic
│   ├── store/               # Zustand state management
│   ├── types/               # TypeScript types
│   └── index.css            # Global styles
├── public/                  # Static assets
├── firebase.json            # Firebase configuration
├── firestore.rules          # Firestore security rules
└── vite.config.ts           # Vite configuration
```

## Usage

### Sending Files

1. Navigate to `/send`
2. Select a file (drag & drop or click to browse)
3. Click "Generate Code & Start"
4. Share the 6-digit code with the receiver
5. Once they connect, click "Send File"
6. Wait for transfer to complete

### Receiving Files

1. Navigate to `/receive`
2. Enter the 6-digit code from the sender
3. Click "Connect & Receive"
4. Wait for the file to transfer
5. Click "Download File" to save

## Architecture

### WebRTC Signaling Flow

```
Sender                    Firestore                    Receiver
  |                          |                            |
  |-- Create Session ------>|                            |
  |<-- Session Code --------|                            |
  |                          |                            |
  |-- Send Offer ---------->|                            |
  |                          |<-- Join Session -----------|
  |                          |<-- Listen for Offer -------|
  |                          |                            |
  |                          |-- Send Answer ----------->||
  |<-- Listen for Answer ----|                            |
  |                          |                            |
  |-- Exchange ICE Candidates via Firestore ------------>|
  |                          |                            |
  |<========= WebRTC DataChannel (P2P) =================>|
  |                          |                            |
  |-- Send File Chunks =================================>|
  |<-- Progress Updates =================================|
  |                          |                            |
```

### Security

- Sessions expire after 24 hours
- One-time use codes
- WebRTC built-in DTLS encryption
- No file storage on server
- Firestore security rules prevent unauthorized access

## Browser Support

- Chrome 86+
- Firefox 78+
- Safari 14.1+
- Edge 86+

## Limitations

- Both devices must be online simultaneously
- NAT/Firewall may block P2P connections (STUN servers configured)
- Large files require stable connection
- No resume support for interrupted transfers

## Future Enhancements

- [ ] Multiple file transfer support
- [ ] Transfer resume capability
- [ ] QR code generation for mobile sharing
- [ ] Transfer history
- [ ] TURN servers for better NAT traversal
- [ ] Chat functionality
- [ ] Group file sharing

## License

MIT

## Deploy to Production

Your app will be hosted at: `http://senddi.web.app/`

### Deployment Checklist

- [ ] Update Firebase config in `.env` with production credentials
- [ ] Set up custom domain (optional) in Firebase Console
- [ ] Configure Firestore indexes if needed
- [ ] Test P2P transfer on different networks
- [ ] Verify PWA installation works
- [ ] Enable Firebase Analytics (optional)

## Support

For issues or questions, please file an issue on the repository.

---

Built with ❤️ using WebRTC and Firebase
