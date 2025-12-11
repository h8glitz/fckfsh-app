import React from 'react';

interface CreateBrandConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  brandName: string;
  isLoading?: boolean;
}

export const CreateBrandConfirmModal: React.FC<CreateBrandConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  brandName,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={!isLoading ? onClose : undefined}
      />
      
      {/* Modal content */}
      <div className="relative bg-white dark:bg-neutral-900 rounded-3xl max-w-[350px] w-[90%] p-lg">
        {/* Header */}
        <div className="text-center mb-md">
          <h2 className="text-2xl font-gill-bold text-black dark:text-white mb-sm">
            Создать бренд?
          </h2>
          <p className="text-neutral-500 text-sm">
            Вы собираетесь создать бренд<br/>
            <span className="font-bold text-black dark:text-white">"{brandName}"</span>
          </p>
        </div>

        {/* Cost */}
        <div className="flex items-center justify-center gap-sm mb-lg bg-neutral-100 dark:bg-neutral-800 rounded-xl py-md">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" fill="#3B82F6"/>
            <path d="M12 8v8M8 12h8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span className="text-xl font-gill-bold text-black dark:text-white">
            40 сапфиров
          </span>
        </div>

        {/* Description */}
        <p className="text-xs text-neutral-500 text-center mb-lg">
          С вашего баланса будет списано 40 сапфиров за создание бренда
        </p>

        {/* Actions */}
        <div className="flex gap-md">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 bg-neutral-100 dark:bg-neutral-800 text-black dark:text-white rounded-xl py-md font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            Отмена
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-xl py-md font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isLoading ? 'Создание...' : 'Создать'}
          </button>
        </div>
      </div>
    </div>
  );
};

