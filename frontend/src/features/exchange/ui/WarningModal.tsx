// Warning/confirmation modal component (T035)
import React from 'react';

interface WarningModalProps {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onClose: () => void;
  onForceDisable?: () => void;
}

export const WarningModal: React.FC<WarningModalProps> = ({
  title = 'Внимание!',
  message = 'У вас есть активные предложения обмена. Если вы отключите обмен, все активные предложения будут отменены.',
  confirmText = 'Понятно',
  cancelText = 'Отключить принудительно',
  onClose,
  onForceDisable,
}) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black opacity-50" 
        onClick={onClose}
      ></div>
      
      {/* Modal content */}
      <div className="w-[320px] bg-[#f1f1f1] rounded-3xl p-6 relative z-10 shadow-lg flex flex-col items-center">
        {/* Warning icon */}
        <div className="bg-yellow-100 rounded-full p-3 mb-4">
          <svg 
            className="w-12 h-12 text-yellow-600" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
            />
          </svg>
        </div>
        
        {/* Title */}
        <h2 className="text-2xl font-bold mb-4 text-center text-gray-900">
          {title}
        </h2>
        
        {/* Message */}
        <div className="text-center mb-6 text-gray-700">
          <p className="leading-relaxed">{message}</p>
        </div>
        
        {/* Action buttons */}
        <div className="flex flex-col gap-3 w-full">
          <button 
            className="bg-[#333] text-white font-bold py-3 px-4 rounded-full w-full hover:bg-[#444] transition-colors"
            onClick={onClose}
          >
            {confirmText}
          </button>
          
          {onForceDisable && (
            <button 
              className="bg-red-500 text-white font-bold py-3 px-4 rounded-full w-full hover:bg-red-600 transition-colors"
              onClick={onForceDisable}
            >
              {cancelText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

