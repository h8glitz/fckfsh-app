// Exchange modal for creating new trades (T030)
import React from 'react';
import { ExchangeItem } from '../model/types';
import { useTheme } from '@/shared/context/ThemeContext';

// Радиальный градиент фона по редкости (от центра) - светлая тема
const getRarityGradient = (rarity?: string): string => {
  switch (rarity?.toUpperCase()) {
    case 'COMMON':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    case 'RARE':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(50,100,255,0.34) 0%, rgba(114,150,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(58,100,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    case 'EPIC':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(173,50,255,0.34) 0%, rgba(177,114,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(166,58,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    case 'MYTHIC':
    case 'LEGENDARY':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(255,50,50,0.34) 0%, rgba(255,114,114,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(255,58,58,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    default:
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
  }
};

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
  const { isDark } = useTheme();
  const canSubmit = selectedMyItem && selectedPlayerItem && !isSubmitting;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Backdrop with blur for dark theme */}
      <div 
        className={`absolute inset-0 ${isDark ? 'bg-black/50 backdrop-blur-sm' : 'bg-black/30'}`} 
        onClick={onClose}
      ></div>

      {/* Modal content */}
      <div 
        className="w-[320px] rounded-3xl p-5 relative z-10 shadow-lg flex flex-col items-center"
        style={{ backgroundColor: isDark ? '#101010' : '#EFEFEF' }}
      >
        {/* Title */}
        <h2 className="text-xl font-bold mb-3">Обмен</h2>

        {/* Select item to give */}
        <div className="w-full mb-2">
          <p className="text-center text-sm font-medium mb-2">Выберите вещь, которую хотите обменять:</p>
          <div className="flex flex-col items-center">
            <div
              className="rounded-[20px] w-[55%] aspect-[4/5] flex items-center justify-center p-3 cursor-pointer hover:opacity-90 transition-opacity"
              style={{ background: selectedMyItem ? getRarityGradient(selectedMyItem.rarity) : '#f3f4f6' }}
              onClick={onOpenMyInventory}
            >
              {selectedMyItem ? (
                <img
                  src={selectedMyItem.image}
                  alt={selectedMyItem.name}
                  className="w-[85%] h-[85%] object-contain"
                />
              ) : (
                <span className="text-text-muted text-sm font-medium">
                  Выбрать вещь
                </span>
              )}
            </div>
            {selectedMyItem && (
              <p className="text-xs text-ui-text-label font-semibold mt-1">{selectedMyItem.name}</p>
            )}
          </div>
        </div>

        {/* Select item to receive */}
        <div className="w-full mb-4">
          <p className="text-center text-sm font-medium mb-2">Выберите вещь, которую хотите получить:</p>
          <div className="flex flex-col items-center">
            <div
              className="rounded-[20px] w-[55%] aspect-[4/5] flex items-center justify-center p-3 cursor-pointer hover:opacity-90 transition-opacity"
              style={{ background: selectedPlayerItem ? getRarityGradient(selectedPlayerItem.rarity) : '#f3f4f6' }}
              onClick={onOpenPlayerInventory}
            >
              {selectedPlayerItem ? (
                <img
                  src={selectedPlayerItem.image}
                  alt={selectedPlayerItem.name}
                  className="w-[85%] h-[85%] object-contain"
                />
              ) : (
                <span className="text-text-muted text-sm font-medium">
                  Выбрать вещь
                </span>
              )}
            </div>
            {selectedPlayerItem && (
              <p className="text-xs text-ui-text-label font-semibold mt-1">{selectedPlayerItem.name}</p>
            )}
          </div>
        </div>

        {/* Action buttons - vertical layout with reduced width */}
        <div className="flex flex-col w-full gap-2">
          <button
            type="button"
            className={`w-[66.67%] mx-auto font-bold py-2.5 rounded-full transition-colors ${
              canSubmit
                ? 'hover:opacity-90'
                : 'bg-bg-active text-text-hint cursor-not-allowed'
            }`}
            style={canSubmit ? { 
              backgroundColor: isDark ? '#D7D7D7' : '#434343',
              color: isDark ? '#000000' : '#FFFFFF'
            } : undefined}
            onClick={onSubmit}
            disabled={!canSubmit}
          >
            {isSubmitting ? 'Отправка...' : 'Отправить'}
          </button>
          <button
            type="button"
            className="w-[66.67%] mx-auto font-bold py-2.5 rounded-full hover:opacity-90 transition-colors"
            style={{ 
              backgroundColor: isDark ? '#919191' : '#BDBDBD',
              color: '#FFFFFF'
            }}
            onClick={onClose}
          >
            Отменить
          </button>
        </div>
      </div>
    </div>
  );
};
