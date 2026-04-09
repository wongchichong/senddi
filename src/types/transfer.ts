export interface FileMetadata {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  totalChunks: number;
}

export interface TransferMessage {
  type: 'metadata' | 'chunk' | 'complete' | 'error';
  data?: FileMetadata | ArrayBuffer;
  index?: number;
  message?: string;
}

export interface TransferProgress {
  sent: number;
  received: number;
  total: number;
  percentage: number;
}
