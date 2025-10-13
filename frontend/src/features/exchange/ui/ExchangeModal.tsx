// Exchange modal for creating new trades (T030)
import React from 'react';
import { ExchangeItem } from '../model/types';

interface ExchangeModalProps {
  selectedMyItem: ExchangeItem | null;
  selectedPlayerItem: ExchangeItem | null;
  isSubmitting?: boolean;
  onOpenMyInventory: () => void;
  onOpenPlayerInventory: () => void;
  onSubmit: () => void;
  onClose: () => void;
}

export const ExchangeModal: React.FC<ExchangeModalProps> = ({
  selectedMyItem,
  selectedPlayerItem,
  isSubmitting = false,
  onOpenMyInventory,
  onOpenPlayerInventory,
  onSubmit,
  onClose,
}) => {
  const canSubmit = selectedMyItem && selectedPlayerItem && !isSubmitting;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black opacity-50" 
        onClick={onClose}
      ></div>
      
      {/* Modal content */}
      <div className="w-[320px] bg-[#f1f1f1] rounded-3xl p-6 relative z-10 shadow-lg flex flex-col items-center">
        {/* Title */}
        <h2 className="text-2xl font-bold mb-5">Создать обмен</h2>
        
        {/* Select item to give */}
        <div className="w-full mb-4">
          <p className="text-center font-medium mb-3">Выбери вещь для обмена</p>
          <div className="flex flex-col items-center">
            <div 
              className="bg-white rounded-xl w-[60%] flex items-center justify-center h-[150px] cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={onOpenMyInventory}
            >
              {selectedMyItem ? (
                <div className="w-[100%] h-[100%] rounded-lg flex items-center justify-center">
                  <img 
                    src={selectedMyItem.image} 
                    alt={selectedMyItem.name} 
                    className="w-[80%] h-[80%] object-contain" 
                  />
                </div>
              ) : (
                <button type="button" className="text-gray-400 font-medium">
                  Выбрать вещь
                </button>
              )}
            </div>
            {selectedMyItem && (
              <p className="text-sm text-[#424242] font-semibold mt-2">
                {selectedMyItem.name}
              </p>
            )}
          </div>
        </div>
        
        {/* Exchange arrow */}
        <div className="my-2">
          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </div>
        
        {/* Select item to receive */}
        <div className="w-full mb-6">
          <p className="text-center font-medium mb-3">Выбери вещь, которую хочешь получить</p>
          <div className="flex flex-col items-center">
            <div 
              className="bg-white rounded-xl w-[60%] flex items-center justify-center h-[150px] cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={onOpenPlayerInventory}
            >
              {selectedPlayerItem ? (
                <div className="w-[100%] h-[100%] rounded-lg flex items-center justify-center">
                  <img 
                    src={selectedPlayerItem.image} 
                    alt={selectedPlayerItem.name} 
                    className="w-[80%] h-[80%] object-contain" 
                  />
                </div>
              ) : (
                <button type="button" className="text-gray-400 font-medium">
                  Выбрать вещь
                </button>
              )}
            </div>
            {selectedPlayerItem && (
              <p className="text-sm text-[#424242] font-semibold mt-2">
                {selectedPlayerItem.name}
              </p>
            )}
          </div>
        </div>
        
        {/* Action buttons */}
        <div className="flex w-full gap-4">
          <button 
            type="button"
            className="w-1/2 bg-white text-[#424242] font-bold py-2 rounded-full hover:bg-gray-100 transition-colors"
            onClick={onClose}
          >
            Отмена
          </button>
          <button 
            type="button"
            className={`w-1/2 font-bold py-2 rounded-full transition-colors ${
              canSubmit 
                ? 'bg-[#424242] text-white hover:bg-[#333]' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
            onClick={onSubmit}
            disabled={!canSubmit}
          >
            {isSubmitting ? 'Отправка...' : 'Обменять'}
          </button>
        </div>
      </div>
    </div>
  );
};

