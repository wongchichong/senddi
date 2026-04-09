import React, { useState, useEffect } from 'react';
import { useTransferStore } from '../store/transferStore';
import { Card } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { ProgressBar } from '../components/UI/ProgressBar';
import FileTransferService from '../services/fileTransfer';
import { webrtcService } from '../services/webrtc';
import { fileTransferService } from '../services/fileTransfer';
import { FileMetadata } from '../types/transfer';

export const ReceivePage: React.FC = () => {
  const [code, setCode] = useState('');
  const [receivedFile, setReceivedFile] = useState<File | null>(null);
  const [fileMetadata, setFileMetadata] = useState<FileMetadata | null>(null);
  
  const {
    status,
    progress,
    error,
    joinSession,
    cancelTransfer,
    reset,
  } = useTransferStore();

  // Setup file receiver when connecting
  useEffect(() => {
    if (status === 'connecting' || status === 'transferring') {
      const dataChannel = webrtcService.getDataChannel();
      if (dataChannel) {
        fileTransferService.receiveFile(
          dataChannel,
          (file, metadata) => {
            setReceivedFile(file);
            setFileMetadata(metadata);
            console.log('File received:', file.name);
          },
          (progress) => {
            // Progress is handled by the store
            console.log('Receiving progress:', progress.percentage + '%');
          },
          (errorMsg) => {
            console.error('Receive error:', errorMsg);
          }
        );
      }
    }
  }, [status]);

  const handleJoinSession = async () => {
    if (code.length !== 6) {
      alert('Please enter a valid 6-digit code');
      return;
    }

    try {
      await joinSession(code);
    } catch (error) {
      console.error('Failed to join session:', error);
    }
  };

  const handleCancel = () => {
    cancelTransfer();
    setCode('');
  };

  const handleReset = () => {
    reset();
    setCode('');
    setReceivedFile(null);
    setFileMetadata(null);
  };

  const handleDownloadFile = () => {
    if (!receivedFile) return;

    const url = URL.createObjectURL(receivedFile);
    const a = document.createElement('a');
    a.href = url;
    a.download = receivedFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Receive Files
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Enter the 6-digit code from the sender
          </p>
        </div>

        <Card>
          {status === 'idle' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Enter 6-Digit Code
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={handleCodeChange}
                  placeholder="000000"
                  className="input-field text-center text-3xl tracking-widest font-mono"
                  maxLength={6}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && code.length === 6) {
                      handleJoinSession();
                    }
                  }}
                />
              </div>

              <Button
                variant="primary"
                className="w-full"
                onClick={handleJoinSession}
                disabled={code.length !== 6}
              >
                Connect & Receive
              </Button>
            </div>
          )}

          {(status === 'connecting' || status === 'waiting') && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-full">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
                  <span className="text-sm text-indigo-700 dark:text-indigo-300">
                    Connecting to sender...
                  </span>
                </div>
              </div>

              <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                <p>Session Code: <span className="font-mono font-bold">{code}</span></p>
              </div>

              <Button
                variant="secondary"
                className="w-full"
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </div>
          )}

          {status === 'transferring' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-6xl mb-4">📥</div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Receiving File
                </h2>
                {progress && progress.total > 0 && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Preparing transfer...
                  </p>
                )}
              </div>

              <ProgressBar
                percentage={progress.percentage}
                label="Download Progress"
              />

              <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                <p>
                  {progress.received} / {progress.total} chunks received
                </p>
              </div>

              <Button
                variant="secondary"
                className="w-full"
                onClick={handleCancel}
              >
                Cancel Transfer
              </Button>
            </div>
          )}

          {status === 'complete' && receivedFile && fileMetadata && (
            <div className="text-center space-y-6">
              <div className="text-6xl">✅</div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Transfer Complete!
              </h2>
              
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-3 justify-center">
                  <span className="text-3xl">📄</span>
                  <div className="text-left">
                    <p className="font-medium text-gray-800 dark:text-gray-200">
                      {receivedFile.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {FileTransferService.formatFileSize(receivedFile.size)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={handleDownloadFile}
                >
                  💾 Download File
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={handleReset}
                >
                  Receive Another File
                </Button>
              </div>
            </div>
          )}

          {status === 'error' && error && (
            <div className="text-center space-y-6">
              <div className="text-6xl">❌</div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Transfer Failed
              </h2>
              <p className="text-red-600 dark:text-red-400">{error}</p>
              <div className="space-y-3">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={handleReset}
                >
                  Try Again
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => window.history.back()}
                >
                  Go Home
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
