class WebRTCService {
  private peerConnection: RTCPeerConnection | null = null;
  private dataChannel: RTCDataChannel | null = null;
  private onConnectionStateChangeCallback: ((state: RTCPeerConnectionState) => void) | null = null;
  private onDataChannelOpenCallback: (() => void) | null = null;
  private onDataChannelMessageCallback: ((event: MessageEvent) => void) | null = null;
  private onDataChannelCloseCallback: (() => void) | null = null;
  private onDataChannelErrorCallback: ((error: Error) => void) | null = null;

  // ICE servers configuration (STUN servers for NAT traversal)
  private configuration: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun3.l.google.com:19302' },
      { urls: 'stun:stun4.l.google.com:19302' },
    ],
  };

  // Initialize peer connection
  initialize(): RTCPeerConnection {
    this.peerConnection = new RTCPeerConnection(this.configuration);

    // Handle ICE candidates
    this.peerConnection.onicecandidate = (event: RTCPeerConnectionIceEvent) => {
      if (event.candidate) {
        // This candidate should be sent to the remote peer via signaling server
        console.log('New ICE candidate:', event.candidate);
      }
    };

    // Handle connection state changes
    this.peerConnection.onconnectionstatechange = () => {
      if (this.onConnectionStateChangeCallback && this.peerConnection) {
        this.onConnectionStateChangeCallback(this.peerConnection.connectionState);
      }
    };

    // Handle incoming data channel (for receiver)
    this.peerConnection.ondatachannel = (event: RTCDataChannelEvent) => {
      this.dataChannel = event.channel;
      this.setupDataChannel();
    };

    return this.peerConnection;
  }

  // Create data channel (for sender)
  createDataChannel(): RTCDataChannel {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    this.dataChannel = this.peerConnection.createDataChannel('fileTransfer', {
      ordered: true, // Ensure chunks arrive in order
    });

    this.setupDataChannel();

    return this.dataChannel;
  }

  // Setup data channel event handlers
  private setupDataChannel(): void {
    if (!this.dataChannel) return;

    this.dataChannel.onopen = () => {
      console.log('Data channel opened');
      if (this.onDataChannelOpenCallback) {
        this.onDataChannelOpenCallback();
      }
    };

    this.dataChannel.onmessage = (event: MessageEvent) => {
      if (this.onDataChannelMessageCallback) {
        this.onDataChannelMessageCallback(event);
      }
    };

    this.dataChannel.onclose = () => {
      console.log('Data channel closed');
      if (this.onDataChannelCloseCallback) {
        this.onDataChannelCloseCallback();
      }
    };

    this.dataChannel.onerror = (error: Event) => {
      console.error('Data channel error:', error);
      if (this.onDataChannelErrorCallback) {
        this.onDataChannelErrorCallback(new Error('Data channel error'));
      }
    };
  }

  // Create SDP offer
  async createOffer(): Promise<RTCSessionDescriptionInit> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    const offer = await this.peerConnection.createOffer();
    await this.peerConnection.setLocalDescription(offer);

    return offer;
  }

  // Handle SDP offer (for receiver)
  async handleOffer(offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await this.peerConnection.createAnswer();
    await this.peerConnection.setLocalDescription(answer);

    return answer;
  }

  // Handle SDP answer (for sender)
  async handleAnswer(answer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
  }

  // Add ICE candidate
  async addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
  }

  // Get data channel
  getDataChannel(): RTCDataChannel | null {
    return this.dataChannel;
  }

  // Check if data channel is ready
  isDataChannelReady(): boolean {
    return this.dataChannel !== null && this.dataChannel.readyState === 'open';
  }

  // Callback setters
  onConnectionStateChange(callback: (state: RTCPeerConnectionState) => void): void {
    this.onConnectionStateChangeCallback = callback;
  }

  onDataChannelOpen(callback: () => void): void {
    this.onDataChannelOpenCallback = callback;
  }

  onDataChannelMessage(callback: (event: MessageEvent) => void): void {
    this.onDataChannelMessageCallback = callback;
  }

  onDataChannelClose(callback: () => void): void {
    this.onDataChannelCloseCallback = callback;
  }

  onDataChannelError(callback: (error: Error) => void): void {
    this.onDataChannelErrorCallback = callback;
  }

  // Close peer connection and data channel
  close(): void {
    if (this.dataChannel) {
      this.dataChannel.close();
      this.dataChannel = null;
    }

    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    console.log('WebRTC connection closed');
  }

  // Get connection state
  getConnectionState(): RTCPeerConnectionState | null {
    return this.peerConnection?.connectionState || null;
  }
}

// Export singleton instance
export const webrtcService = new WebRTCService();
export default WebRTCService;
