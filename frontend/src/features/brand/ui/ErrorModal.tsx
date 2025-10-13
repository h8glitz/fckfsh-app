/**
 * ErrorModal Component
 * 
 * Modal for displaying error messages
 */

import React from 'react';

interface ErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
  type?: string;
}

export const ErrorModal: React.FC<ErrorModalProps> = ({ isOpen, onClose, message, type }) => {
  if (!isOpen || !message) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="relative bg-white w-[90%] max-w-sm rounded-2xl p-6 mx-auto">
        <div className="text-center mb-4">
          <p className="text-base font-gill-light text-gray-800">{message}</p>
        </div>
        <div className="flex justify-center">
          <button
            onClick={onClose}
            className="bg-[#6a6a6a] hover:bg-[#555] text-white font-gill-bold py-1.5 px-8 rounded-full text-sm transition"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

