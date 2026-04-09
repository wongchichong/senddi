import React, { useState, useEffect } from 'react';
import { useTransferStore } from '../store/transferStore';
import { Card } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { FilePicker } from '../components/UI/FilePicker';
import { CodeDisplay } from '../components/UI/CodeDisplay';
import { ProgressBar } from '../components/UI/ProgressBar';
import FileTransferService from '../services/fileTransfer';
import { webrtcService } from '../services/webrtc';

export const SendPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const {
    sessionCode,
    status,
    fileInfo,
    progress,
    error,
    createSession,
    sendFile,
    cancelTransfer,
    reset,
  } = useTransferStore();

  // Setup receiver listener when waiting
  useEffect(() => {
    if (status === 'waiting' && sessionCode) {
      // Listen for incoming connection and file transfer
      webrtcService.onDataChannelOpen(() => {
        console.log('Receiver connected, ready to send file');
      });
    }
  }, [status, sessionCode]);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleStartTransfer = async () => {
    if (!selectedFile) return;
    
    try {
      await createSession();
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  const handleSendFile = async () => {
    if (!selectedFile) return;
    
    try {
      await sendFile(selectedFile);
    } catch (error) {
      console.error('Failed to send file:', error);
    }
  };

  const handleCancel = () => {
    cancelTransfer();
    setSelectedFile(null);
  };

  const handleReset = () => {
    reset();
    setSelectedFile(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Send Files
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Select a file and share the code with the receiver
          </p>
        </div>

        <Card>
          {status === 'idle' && (
            <div className="space-y-6">
              <FilePicker onFileSelect={handleFileSelect} />
              
              {selectedFile && (
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">📄</span>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 dark:text-gray-200">
                          {selectedFile.name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {FileTransferService.formatFileSize(selectedFile.size)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={handleStartTransfer}
                  >
                    Generate Code & Start
                  </Button>
                </div>
              )}
            </div>
          )}

          {(status === 'waiting' || status === 'connecting') && sessionCode && (
            <div className="space-y-6">
              <CodeDisplay code={sessionCode} label="Share this code with receiver" />
              
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-full">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
                  <span className="text-sm text-indigo-700 dark:text-indigo-300">
                    {status === 'waiting' ? 'Waiting for receiver to connect...' : 'Connecting...'}
                  </span>
                </div>
              </div>

              {selectedFile && status === 'connecting' && (
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={handleSendFile}
                >
                  Send File
                </Button>
              )}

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
                <div className="text-6xl mb-4">📤</div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Sending File
                </h2>
                {fileInfo && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {fileInfo.name} - {FileTransferService.formatFileSize(fileInfo.size)}
                  </p>
                )}
              </div>

              <ProgressBar
                percentage={progress.percentage}
                label="Transfer Progress"
              />

              <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                <p>
                  {progress.sent} / {progress.total} chunks sent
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

          {status === 'complete' && (
            <div className="text-center space-y-6">
              <div className="text-6xl">✅</div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Transfer Complete!
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Your file has been successfully sent
              </p>
              <Button
                variant="primary"
                className="w-full"
                onClick={handleReset}
              >
                Send Another File
              </Button>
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
