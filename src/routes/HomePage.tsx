import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/UI/Button';
import { Card } from '../components/UI/Card';

export const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          {/* Hero Section */}
          <div className="mb-12">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
              Send Files
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {' '}Anywhere
              </span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-2">
              Fast, secure, peer-to-peer file sharing
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No file size limits. No uploads to server. Direct device-to-device transfer.
            </p>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card>
              <div className="text-4xl mb-3">🔒</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                End-to-End Encrypted
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                WebRTC ensures your files are encrypted during transfer
              </p>
            </Card>

            <Card>
              <div className="text-4xl mb-3">⚡</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Lightning Fast
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Direct P2P connection means maximum transfer speed
              </p>
            </Card>

            <Card>
              <div className="text-4xl mb-3">🎯</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Simple to Use
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Just share a 6-digit code and start transferring
              </p>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/send">
              <Button variant="primary" className="w-full sm:w-auto text-lg px-8 py-4">
                📤 Send Files
              </Button>
            </Link>
            <Link to="/receive">
              <Button variant="secondary" className="w-full sm:w-auto text-lg px-8 py-4">
                📥 Receive Files
              </Button>
            </Link>
          </div>

          {/* How It Works */}
          <div className="mt-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
              How It Works
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  1
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Select File
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Choose the file you want to send
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  2
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Share Code
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Give the 6-digit code to the receiver
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  3
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Transfer Complete
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  File transfers directly to receiver's device
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
