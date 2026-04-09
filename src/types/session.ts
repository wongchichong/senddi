export interface Session {
  sessionId: string;
  createdAt: Date;
  expiresAt: Date;
  status: 'waiting' | 'connecting' | 'connected' | 'completed' | 'error';
  senderId: string;
  receiverId?: string;
  fileInfo?: {
    name: string;
    size: number;
    type: string;
  };
}

export interface SignalData {
  type: 'offer' | 'answer' | 'ice-candidate';
  data: any;
  createdAt: Date;
}

export interface ICECandidateData {
  candidate: string;
  sdpMid: string;
  sdpMLineIndex: number;
}
