import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc,
  serverTimestamp,
  DocumentData,
  QuerySnapshot
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Session, SignalData } from '../types/session';

const SESSIONS_COLLECTION = 'sessions';
const SIGNALS_SUBCOLLECTION = 'signals';
const SESSION_DURATION_HOURS = 24;

// Generate random 6-digit code
function generateSessionCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Create a new session
export async function createSession(senderId: string): Promise<string> {
  const sessionId = generateSessionCode();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_HOURS * 60 * 60 * 1000);

  const sessionData: Omit<Session, 'createdAt' | 'expiresAt'> = {
    sessionId,
    status: 'waiting',
    senderId,
  };

  await setDoc(doc(db, SESSIONS_COLLECTION, sessionId), {
    ...sessionData,
    createdAt: serverTimestamp(),
    expiresAt: serverTimestamp(),
  });

  // We need to set actual dates for local use
  await updateDoc(doc(db, SESSIONS_COLLECTION, sessionId), {
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  });

  return sessionId;
}

// Join an existing session
export async function joinSession(sessionId: string, receiverId: string): Promise<Session | null> {
  const sessionRef = doc(db, SESSIONS_COLLECTION, sessionId);
  const sessionSnap = await getDoc(sessionRef);

  if (!sessionSnap.exists()) {
    return null;
  }

  const session = sessionSnap.data() as Session;

  // Check if session is expired
  if (new Date(session.expiresAt) < new Date()) {
    throw new Error('Session has expired');
  }

  // Check if session is still waiting
  if (session.status !== 'waiting') {
    throw new Error('Session is no longer available');
  }

  // Update session with receiver
  await updateDoc(sessionRef, {
    receiverId,
    status: 'connecting',
  });

  return { ...session, receiverId, status: 'connecting' };
}

// Send SDP offer
export async function sendOffer(sessionId: string, offer: RTCSessionDescriptionInit): Promise<void> {
  const signalsRef = collection(db, SESSIONS_COLLECTION, sessionId, SIGNALS_SUBCOLLECTION);
  
  await addDoc(signalsRef, {
    type: 'offer',
    data: offer,
    createdAt: serverTimestamp(),
  });
}

// Send SDP answer
export async function sendAnswer(sessionId: string, answer: RTCSessionDescriptionInit): Promise<void> {
  const signalsRef = collection(db, SESSIONS_COLLECTION, sessionId, SIGNALS_SUBCOLLECTION);
  
  await addDoc(signalsRef, {
    type: 'answer',
    data: answer,
    createdAt: serverTimestamp(),
  });
}

// Send ICE candidate
export async function sendIceCandidate(sessionId: string, candidate: RTCIceCandidateInit): Promise<void> {
  const signalsRef = collection(db, SESSIONS_COLLECTION, sessionId, SIGNALS_SUBCOLLECTION);
  
  await addDoc(signalsRef, {
    type: 'ice-candidate',
    data: candidate,
    createdAt: serverTimestamp(),
  });
}

// Listen for signals (offers, answers, ICE candidates)
export function listenForSignals(
  sessionId: string, 
  callback: (signal: SignalData) => void
): () => void {
  const signalsRef = collection(db, SESSIONS_COLLECTION, sessionId, SIGNALS_SUBCOLLECTION);
  const signalsQuery = query(signalsRef, orderBy('createdAt', 'asc'));

  const unsubscribe = onSnapshot(signalsQuery, (snapshot: QuerySnapshot<DocumentData>) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'added') {
        const data = change.doc.data() as SignalData;
        callback(data);
      }
    });
  });

  return unsubscribe;
}

// Update session status
export async function updateSessionStatus(
  sessionId: string, 
  status: Session['status']
): Promise<void> {
  const sessionRef = doc(db, SESSIONS_COLLECTION, sessionId);
  await updateDoc(sessionRef, { status });
}

// Update session with file info
export async function updateSessionFileInfo(
  sessionId: string, 
  fileInfo: Session['fileInfo']
): Promise<void> {
  const sessionRef = doc(db, SESSIONS_COLLECTION, sessionId);
  await updateDoc(sessionRef, { fileInfo });
}

// Get session details
export async function getSession(sessionId: string): Promise<Session | null> {
  const sessionRef = doc(db, SESSIONS_COLLECTION, sessionId);
  const sessionSnap = await getDoc(sessionRef);

  if (!sessionSnap.exists()) {
    return null;
  }

  return sessionSnap.data() as Session;
}

// Cleanup session (mark as completed)
export async function cleanupSession(sessionId: string): Promise<void> {
  const sessionRef = doc(db, SESSIONS_COLLECTION, sessionId);
  await updateDoc(sessionRef, { 
    status: 'completed',
    completedAt: new Date().toISOString()
  });
}

// Listen for session status changes
export function listenForSessionStatus(
  sessionId: string,
  callback: (status: Session['status']) => void
): () => void {
  const sessionRef = doc(db, SESSIONS_COLLECTION, sessionId);

  const unsubscribe = onSnapshot(sessionRef, (snapshot) => {
    if (snapshot.exists()) {
      const session = snapshot.data() as Session;
      callback(session.status);
    }
  });

  return unsubscribe;
}
