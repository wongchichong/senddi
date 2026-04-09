import { FileMetadata, TransferMessage, TransferProgress } from '../types/transfer';

const CHUNK_SIZE = 16 * 1024; // 16KB chunks

class FileTransferService {
  // Send file through data channel
  async sendFile(
    file: File,
    dataChannel: RTCDataChannel,
    onProgress: (progress: TransferProgress) => void
  ): Promise<void> {
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    
    // Create file metadata
    const metadata: FileMetadata = {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      totalChunks,
    };

    // Send metadata first
    const metadataMessage: TransferMessage = {
      type: 'metadata',
      data: metadata,
    };
    dataChannel.send(JSON.stringify(metadataMessage));

    // Read and send file chunks
    let sentChunks = 0;

    return new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      let currentChunk = 0;

      const readNextChunk = () => {
        if (currentChunk >= totalChunks) {
          // All chunks sent, send complete message
          const completeMessage: TransferMessage = {
            type: 'complete',
          };
          dataChannel.send(JSON.stringify(completeMessage));
          
          onProgress({
            sent: sentChunks,
            received: 0,
            total: totalChunks,
            percentage: 100,
          });
          
          resolve();
          return;
        }

        const start = currentChunk * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunk = file.slice(start, end);

        fileReader.onload = () => {
          if (dataChannel.readyState !== 'open') {
            reject(new Error('Data channel closed during transfer'));
            return;
          }

          // Send chunk index as JSON first, then the ArrayBuffer
          const header = JSON.stringify({
            type: 'chunk',
            index: currentChunk,
          });
          
          dataChannel.send(header);
          dataChannel.send(fileReader.result as ArrayBuffer);

          currentChunk++;
          sentChunks++;

          // Update progress
          onProgress({
            sent: sentChunks,
            received: 0,
            total: totalChunks,
            percentage: Math.round((sentChunks / totalChunks) * 100),
          });

          // Read next chunk
          readNextChunk();
        };

        fileReader.onerror = () => {
          const errorMessage: TransferMessage = {
            type: 'error',
            message: 'Error reading file chunk',
          };
          dataChannel.send(JSON.stringify(errorMessage));
          reject(new Error('Error reading file'));
        };

        fileReader.readAsArrayBuffer(chunk);
      };

      // Start reading chunks
      readNextChunk();
    });
  }

  // Receive file through data channel
  receiveFile(
    dataChannel: RTCDataChannel,
    onFileReceived: (file: File, metadata: FileMetadata) => void,
    onProgress: (progress: TransferProgress) => void,
    onError: (error: string) => void
  ): void {
    let fileMetadata: FileMetadata | null = null;
    const chunks: ArrayBuffer[] = [];
    let receivedChunks = 0;

    dataChannel.onmessage = async (event: MessageEvent) => {
      try {
        // Check if it's a string message (metadata, complete, error, or chunk header)
        if (typeof event.data === 'string') {
          const message: TransferMessage = JSON.parse(event.data);

          if (message.type === 'metadata') {
            fileMetadata = message.data as FileMetadata;
            console.log('Receiving file:', fileMetadata.name, fileMetadata.size, 'bytes');
          } else if (message.type === 'complete') {
            // Reconstruct file from chunks
            if (!fileMetadata) {
              onError('No file metadata received');
              return;
            }

            const blob = new Blob(chunks, { type: fileMetadata.type });
            const file = new File([blob], fileMetadata.name, {
              type: fileMetadata.type,
              lastModified: fileMetadata.lastModified,
            });

            onFileReceived(file, fileMetadata);
          } else if (message.type === 'error') {
            onError(message.message || 'Unknown error occurred');
          } else if (message.type === 'chunk' && message.index !== undefined) {
            // This is a chunk header, the actual data will come in the next message
            // We'll handle it when we receive the ArrayBuffer
          }
        } else if (event.data instanceof ArrayBuffer) {
          // This is a file chunk
          if (!fileMetadata) {
            onError('Received chunk before metadata');
            return;
          }

          chunks.push(event.data);
          receivedChunks++;

          // Update progress
          onProgress({
            sent: 0,
            received: receivedChunks,
            total: fileMetadata.totalChunks,
            percentage: Math.round((receivedChunks / fileMetadata.totalChunks) * 100),
          });
        }
      } catch (error) {
        console.error('Error processing message:', error);
        onError('Error processing file data');
      }
    };
  }

  // Format file size for display
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  // Validate file before transfer
  static validateFile(file: File): { valid: boolean; error?: string } {
    const MAX_FILE_SIZE = 10 * 1024 * 1024 * 1024; // 10GB
    
    if (file.size === 0) {
      return { valid: false, error: 'File is empty' };
    }
    
    if (file.size > MAX_FILE_SIZE) {
      return { 
        valid: false, 
        error: `File too large. Maximum size is ${FileTransferService.formatFileSize(MAX_FILE_SIZE)}` 
      };
    }
    
    return { valid: true };
  }
}

export const fileTransferService = new FileTransferService();
export default FileTransferService;
