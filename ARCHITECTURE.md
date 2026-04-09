# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        User Devices                          │
│                                                              │
│  ┌──────────────┐                        ┌──────────────┐   │
│  │   Sender     │                        │   Receiver   │   │
│  │   Device     │                        │   Device     │   │
│  │              │                        │              │   │
│  │  ┌────────┐  │                        │  ┌────────┐  │   │
│  │  │ React  │  │                        │  │ React  │  │   │
│  │  │  PWA   │  │                        │  │  PWA   │  │   │
│  │  └────┬───┘  │                        │  └────┬───┘  │   │
│  │       │      │                        │       │      │   │
│  │  ┌────▼───┐  │    WebRTC DataChannel  │  ┌────▼───┐  │   │
│  │  │WebRTC  │◄─┼────────────────────────┼──┤WebRTC  │  │   │
│  │  │Service │  │    (P2P Connection)    │  │Service │  │   │
│  │  └────┬───┘  │                        │  └────┬───┘  │   │
│  │       │      │                        │       │      │   │
│  │  ┌────▼───┐  │                        │  ┌────▼───┐  │   │
│  │  │State   │  │                        │  │State   │  │   │
│  │  │Store   │  │                        │  │Store   │  │   │
│  │  └────────┘  │                        │  └────────┘  │   │
│  └──────┬───────┘                        └──────┬───────┘   │
│         │                                       │           │
└─────────┼───────────────────────────────────────┼───────────┘
          │                                       │
          │  Firestore (Signaling Only)           │
          │  ┌──────────────────────────────┐    │
          └─►│  Sessions Collection         │◄───┘
             │                              │
             │  • Session Metadata          │
             │  • SDP Offers/Answers        │
             │  • ICE Candidates            │
             │  • Session Status            │
             │                              │
             │  ❌ NO FILE DATA             │
             │  ❌ NO FILE STORAGE          │
             └──────────────────────────────┘
```

## Data Flow Diagram

### Phase 1: Session Setup

```
Sender                          Firestore                      Receiver
  |                                 |                              |
  |-- Create Session ------------->|                              |
  |   (generate 6-digit code)      |                              |
  |<-- Session Code ---------------|                              |
  |   (e.g., "123456")             |                              |
  |                                 |                              |
  |  [UI: Show code to user]       |                              |
  |                                 |                              |
```

### Phase 2: Connection Establishment

```
Sender                          Firestore                      Receiver
  |                                 |                              |
  |                                 |<-- Join Session -------------|
  |                                 |   (code: "123456")           |
  |                                 |                              |
  |-- Create SDP Offer ----------->|                              |
  |                                 |                              |
  |                                 |-- Send Offer --------------->|
  |                                 |                              |
  |                                 |<-- Create SDP Answer --------|
  |                                 |                              |
  |<-- Receive Answer --------------|                              |
  |                                 |                              |
  |<-- Exchange ICE Candidates ---->|<-- Exchange ICE Candidates --|
  |                                 |                              |
  |===== WebRTC DataChannel Established ==========================|
  |                                 |                              |
```

### Phase 3: File Transfer

```
Sender                          Firestore                      Receiver
  |                                 |                              |
  |-- Send File Metadata ================================>|       |
  |   (name, size, type, chunks)    |                       |       |
  |                                 |                              |
  |-- Send Chunk 0 =======================================>|       |
  |-- Send Chunk 1 =======================================>|       |
  |-- Send Chunk 2 =======================================>|       |
  |           ...                                         |       |
  |-- Send Chunk N =======================================>|       |
  |                                 |                              |
  |  [Progress Updates]             |   [Progress Updates]        |
  |                                 |                              |
  |-- Transfer Complete =================================>|       |
  |                                 |                              |
  |                                 |  [Reconstruct File]         |
  |                                 |  [Trigger Download]         |
  |                                 |                              |
```

### Phase 4: Cleanup

```
Sender                          Firestore                      Receiver
  |                                 |                              |
  |-- Mark Session Complete ------->|                              |
  |                                 |   [Session Status: Complete] |
  |                                 |   [Expires in 24 hours]      |
  |                                 |                              |
  |  [UI: Show Success]             |   [UI: Show Success]        |
  |                                 |                              |
  |  [Close WebRTC Connection]      |   [Close WebRTC Connection] |
  |                                 |                              |
```

## Component Architecture

```
src/
├── App.tsx                         # Root component with routing
│
├── components/UI/                  # Reusable UI components
│   ├── Button.tsx                  # Styled button component
│   ├── Card.tsx                    # Card container
│   ├── CodeDisplay.tsx             # 6-digit code with copy
│   ├── FilePicker.tsx              # Drag & drop file selector
│   ├── ProgressBar.tsx             # Transfer progress bar
│   └── Toast.tsx                   # Notification toast
│
├── config/
│   └── firebase.ts                 # Firebase initialization
│
├── routes/                         # Page components
│   ├── HomePage.tsx                # Landing page
│   ├── SendPage.tsx                # Send file workflow
│   └── ReceivePage.tsx             # Receive file workflow
│
├── services/                       # Business logic
│   ├── signaling.ts                # Firestore signaling operations
│   │   ├── createSession()
│   │   ├── joinSession()
│   │   ├── sendOffer()
│   │   ├── sendAnswer()
│   │   ├── sendIceCandidate()
│   │   └── listenForSignals()
│   │
│   ├── webrtc.ts                   # WebRTC peer connection
│   │   ├── initialize()
│   │   ├── createDataChannel()
│   │   ├── createOffer()
│   │   ├── handleOffer()
│   │   ├── handleAnswer()
│   │   └── addIceCandidate()
│   │
│   └── fileTransfer.ts             # File chunking logic
│       ├── sendFile()
│       ├── receiveFile()
│       ├── formatFileSize()
│       └── validateFile()
│
├── store/
│   └── transferStore.ts            # Zustand state management
│       ├── sessionCode
│       ├── status
│       ├── fileInfo
│       ├── progress
│       ├── createSession()
│       ├── joinSession()
│       ├── sendFile()
│       └── cancelTransfer()
│
└── types/                          # TypeScript definitions
    ├── transfer.ts                 # File transfer types
    └── session.ts                  # Session types
```

## State Management Flow

```
┌─────────────────────────────────────────────────────────┐
│                    Zustand Store                         │
│                                                          │
│  State:                                                  │
│  ┌─────────────────────────────────────────────────┐    │
│  │ • sessionCode: string | null                     │    │
│  │ • status: idle | waiting | connecting | ...     │    │
│  │ • fileInfo: FileMetadata | null                  │    │
│  │ • progress: TransferProgress                     │    │
│  │ • error: string | null                           │    │
│  └─────────────────────────────────────────────────┘    │
│                           │                              │
│  Actions:                                               │
│  ┌─────────────────────────────────────────────────┐    │
│  │ • createSession()  →  Signaling Service         │    │
│  │ • joinSession()     →  Signaling Service        │    │
│  │ • sendFile()        →  WebRTC + FileTransfer    │    │
│  │ • cancelTransfer()  →  Cleanup everything       │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    React Components                      │
│                                                          │
│  SendPage.tsx                      ReceivePage.tsx      │
│  ┌──────────────────────┐         ┌──────────────────┐ │
│  │ • FilePicker         │         │ • Code Input     │ │
│  │ • CodeDisplay        │         │ • Progress Bar   │ │
│  │ • ProgressBar        │         │ • Download Btn   │ │
│  │ • Status Messages    │         │ • Status Msgs    │ │
│  └──────────────────────┘         └──────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## Security Model

```
┌──────────────────────────────────────────────────────────┐
│                    Security Layers                        │
│                                                           │
│  1. Application Layer                                    │
│     ├─ 6-digit session codes (random, one-time use)     │
│     ├─ 24-hour session expiration                       │
│     └─ File validation (size, type)                     │
│                                                           │
│  2. Transport Layer                                      │
│     ├─ WebRTC DTLS encryption (built-in)                │
│     ├─ HTTPS for all server communication               │
│     └─ Secure WebSocket for Firestore                   │
│                                                           │
│  3. Server Layer                                         │
│     ├─ Firestore security rules                         │
│     ├─ No file storage on server                        │
│     └─ Session cleanup (TTL policy)                     │
│                                                           │
│  4. Infrastructure Layer                                 │
│     ├─ Firebase Hosting (HTTPS enforced)                │
│     ├─ Security headers configured                      │
│     └─ PWA service worker (cached assets)               │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

## File Transfer Protocol

```
┌─────────────────────────────────────────────────────────┐
│              WebRTC DataChannel Messages                 │
│                                                          │
│  Message 1: Metadata (JSON)                             │
│  ┌──────────────────────────────────────────────────┐   │
│  │ {                                                 │   │
│  │   "type": "metadata",                            │   │
│  │   "data": {                                      │   │
│  │     "name": "document.pdf",                      │   │
│  │     "size": 1048576,                             │   │
│  │     "type": "application/pdf",                   │   │
│  │     "lastModified": 1234567890,                  │   │
│  │     "totalChunks": 64                            │   │
│  │   }                                               │   │
│  │ }                                                 │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  Message 2-N: Chunks (Header JSON + ArrayBuffer)        │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Header: { "type": "chunk", "index": 0 }          │   │
│  │ Data: <ArrayBuffer - 16KB>                       │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Header: { "type": "chunk", "index": 1 }          │   │
│  │ Data: <ArrayBuffer - 16KB>                       │   │
│  └──────────────────────────────────────────────────┘   │
│  ...                                                     │
│                                                          │
│  Final Message: Complete (JSON)                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │ { "type": "complete" }                           │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  Chunk Size: 16KB (configurable)                        │
│  Ordered: Yes (chunks arrive in sequence)               │
│  Reliable: Yes (WebRTC guarantees delivery)             │
└─────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  Firebase Infrastructure                 │
│                                                          │
│  Firebase Hosting (senddi.web.app)                      │
│  ┌────────────────────────────────────────────────┐     │
│  │ • Static assets (HTML, CSS, JS)                │     │
│  │ • PWA manifest & service worker                │     │
│  │ • Global CDN (fast worldwide delivery)         │     │
│  │ • HTTPS enforced                               │     │
│  └────────────────────────────────────────────────┘     │
│                           │                              │
│  Firestore Database                                     │
│  ┌────────────────────────────────────────────────┐     │
│  │ • Session metadata                             │     │
│  │ • WebRTC signaling data                        │     │
│  │ • Real-time synchronization                    │     │
│  │ • Auto-expiration (24 hours)                   │     │
│  └────────────────────────────────────────────────┘     │
│                                                          │
│  Google STUN Servers                                     │
│  ┌────────────────────────────────────────────────┐     │
│  │ • NAT traversal                                │     │
│  │ • Public, free                                 │     │
│  │ • No media/file data passes through            │     │
│  └────────────────────────────────────────────────┘     │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

This architecture ensures:
- ✅ **Privacy**: Files never touch the server
- ✅ **Security**: End-to-end encryption
- ✅ **Performance**: Direct P2P transfer
- ✅ **Scalability**: Server only handles signaling
- ✅ **Reliability**: WebRTC guarantees delivery
- ✅ **Simplicity**: Easy to use with 6-digit codes
