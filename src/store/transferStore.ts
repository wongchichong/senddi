import { create } from 'zustand';
import { FileMetadata, TransferProgress } from '../types/transfer';
import { webrtcService } from '../services/webrtc';
import FileTransferService, { fileTransferService } from '../services/fileTransfer';
import * as signaling from '../services/signaling';

export type TransferStatus = 
  | 'idle' 
  | 'waiting' 
  | 'connecting' 
  | 'transferring' 
  | 'complete' 
  | 'error';

interface TransferState {
  // State
  sessionCode: string | null;
  status: TransferStatus;
  fileInfo: FileMetadata | null;
  progress: TransferProgress;
  error: string | null;
  isSender: boolean | null;
  
  // Internal
  peerConnectionInitialized: boolean;
  dataChannelReady: boolean;
  signalUnsubscribe: (() => void) | null;
  statusUnsubscribe: (() => void) | null;

  // Actions
  createSession: () => Promise<void>;
  joinSession: (code: string) => Promise<void>;
  sendFile: (file: File) => Promise<void>;
  cancelTransfer: () => void;
  reset: () => void;
  setError: (error: string) => void;
}

const generateUserId = () => `user_${Math.random().toString(36).substr(2, 9)}`;

export const useTransferStore = create<TransferState>((set, get) => ({
  // Initial state
  sessionCode: null,
  status: 'idle',
  fileInfo: null,
  progress: { sent: 0, received: 0, total: 0, percentage: 0 },
  error: null,
  isSender: null,
  peerConnectionInitialized: false,
  dataChannelReady: false,
  signalUnsubscribe: null,
  statusUnsubscribe: null,

  // Create a new session (sender)
  createSession: async () => {
    try {
      set({ status: 'waiting', error: null, isSender: true });
      
      const userId = generateUserId();
      const sessionCode = await signaling.createSession(userId);
      
      set({ sessionCode });
      
      // Initialize WebRTC
      webrtcService.initialize();
      webrtcService.onConnectionStateChange((state) => {
        console.log('Connection state:', state);
        if (state === 'failed' || state === 'disconnected') {
          set({ status: 'error', error: 'Connection failed' });
        }
      });

      webrtcService.onDataChannelOpen(() => {
        console.log('Data channel ready for file transfer');
        set({ dataChannelReady: true });
      });

      // Create data channel
      webrtcService.createDataChannel();

      // Create SDP offer
      const offer = await webrtcService.createOffer();
      await signaling.sendOffer(sessionCode, offer);

      // Listen for signals (answer and ICE candidates)
      const unsubscribe = signaling.listenForSignals(sessionCode, async (signal) => {
        if (signal.type === 'answer') {
          await webrtcService.handleAnswer(signal.data);
          set({ status: 'connecting' });
        } else if (signal.type === 'ice-candidate') {
          await webrtcService.addIceCandidate(signal.data);
        }
      });

      set({ signalUnsubscribe: unsubscribe });

      // Listen for status changes
      const statusUnsubscribe = signaling.listenForSessionStatus(sessionCode, (status) => {
        if (status === 'completed') {
          set({ status: 'complete' });
        }
      });

      set({ 
        statusUnsubscribe,
        peerConnectionInitialized: true,
        status: 'waiting'
      });

    } catch (error: any) {
      console.error('Error creating session:', error);
      set({ 
        status: 'error', 
        error: error.message || 'Failed to create session' 
      });
    }
  },

  // Join an existing session (receiver)
  joinSession: async (code: string) => {
    try {
      set({ status: 'connecting', error: null, isSender: false, sessionCode: code });
      
      const userId = generateUserId();
      const session = await signaling.joinSession(code, userId);
      
      if (!session) {
        set({ status: 'error', error: 'Session not found' });
        return;
      }

      // Initialize WebRTC
      webrtcService.initialize();
      webrtcService.onConnectionStateChange((state) => {
        console.log('Connection state:', state);
        if (state === 'failed' || state === 'disconnected') {
          set({ status: 'error', error: 'Connection failed' });
        }
      });

      webrtcService.onDataChannelOpen(() => {
        console.log('Data channel ready for file transfer');
        set({ dataChannelReady: true });
      });

      // Listen for signals (offer and ICE candidates)
      const unsubscribe = signaling.listenForSignals(code, async (signal) => {
        if (signal.type === 'offer') {
          const answer = await webrtcService.handleOffer(signal.data);
          await signaling.sendAnswer(code, answer);
        } else if (signal.type === 'ice-candidate') {
          await webrtcService.addIceCandidate(signal.data);
        }
      });

      set({ signalUnsubscribe: unsubscribe });

      // Listen for status changes
      const statusUnsubscribe = signaling.listenForSessionStatus(code, (status) => {
        if (status === 'completed') {
          set({ status: 'complete' });
        }
      });

      set({ 
        statusUnsubscribe,
        peerConnectionInitialized: true,
        status: 'connecting'
      });

    } catch (error: any) {
      console.error('Error joining session:', error);
      set({ 
        status: 'error', 
        error: error.message || 'Failed to join session' 
      });
    }
  },

  // Send file
  sendFile: async (file: File) => {
    try {
      // Validate file
      const validation = FileTransferService.validateFile(file);
      if (!validation.valid) {
        set({ status: 'error', error: validation.error || 'Invalid file' });
        return;
      }

      set({ 
        status: 'transferring', 
        fileInfo: {
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified,
          totalChunks: Math.ceil(file.size / (16 * 1024)),
        }
      });

      // Update session with file info
      const { sessionCode } = get();
      if (sessionCode) {
        await signaling.updateSessionFileInfo(sessionCode, {
          name: file.name,
          size: file.size,
          type: file.type,
        });
      }

      // Send file
      const dataChannel = webrtcService.getDataChannel();
      if (!dataChannel) {
        throw new Error('Data channel not available');
      }

      await fileTransferService.sendFile(
        file,
        dataChannel,
        (progress) => {
          set({ progress });
        }
      );

      // Transfer complete
      set({ status: 'complete' });
      
      // Cleanup session
      if (sessionCode) {
        await signaling.cleanupSession(sessionCode);
      }

    } catch (error: any) {
      console.error('Error sending file:', error);
      set({ 
        status: 'error', 
        error: error.message || 'Failed to send file' 
      });
    }
  },

  // Cancel transfer
  cancelTransfer: () => {
    const { signalUnsubscribe, statusUnsubscribe } = get();
    
    if (signalUnsubscribe) signalUnsubscribe();
    if (statusUnsubscribe) statusUnsubscribe();
    
    webrtcService.close();
    
    set({
      sessionCode: null,
      status: 'idle',
      fileInfo: null,
      progress: { sent: 0, received: 0, total: 0, percentage: 0 },
      error: null,
      isSender: null,
      peerConnectionInitialized: false,
      dataChannelReady: false,
      signalUnsubscribe: null,
      statusUnsubscribe: null,
    });
  },

  // Reset state
  reset: () => {
    const { cancelTransfer } = get();
    cancelTransfer();
  },

  // Set error
  setError: (error: string) => {
    set({ status: 'error', error });
  },
}));
