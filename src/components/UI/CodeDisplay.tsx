import React, { useState } from 'react';
import { Button } from './Button';

interface CodeDisplayProps {
  code: string;
  label?: string;
}

export const CodeDisplay: React.FC<CodeDisplayProps> = ({ code, label = 'Your Code' }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="text-center">
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{label}</p>
      <div className="flex items-center justify-center gap-3">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-4xl font-bold px-8 py-4 rounded-lg tracking-widest">
          {code.split('').map((digit, index) => (
            <span key={index} className="inline-block animate-pulse-slow" style={{ animationDelay: `${index * 100}ms` }}>
              {digit}
            </span>
          ))}
        </div>
        <Button
          variant="secondary"
          onClick={copyToClipboard}
          className="px-4 py-2"
        >
          {copied ? '✓' : '📋'}
        </Button>
      </div>
      {copied && (
        <p className="text-green-600 text-sm mt-2 animate-fade-in">Copied to clipboard!</p>
      )}
    </div>
  );
};
