import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import type { GameResultModalProps } from '../model/gameTypes';

/**
 * Компонент модального окна с результатами игры
 */
export const GameResultModal: React.FC<GameResultModalProps> = ({ 
  isOpen, 
  score, 
  glamReward, 
  title,
  onClose 
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation('games');

  if (!isOpen) return null;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[9999] bg-black/70">
      <div className="w-[85%] max-w-[320px] bg-white rounded-2xl shadow-lg overflow-hidden text-black">
        {/* Заголовок */}
        <div className="bg-[#6a6a6a] text-white text-center py-4 px-6">
          <h2 className="text-2xl font-gill-bold">{title || t('game_over')}</h2>
        </div>
        
        {/* Результаты */}
        <div className="p-6 flex flex-col items-center">
          {(score > 0 || score === 0) && (
            <div className="mb-4 text-center">
              <p className="text-xl mb-2 text-black">
                {t('score_gained')}: <span className="font-bold text-2xl">{score}</span>
              </p>
            </div>
          )}
          
          {(glamReward > 0 || glamReward === 0) && (
            <div className="flex flex-col items-center justify-center my-4">
              <p className="text-xl mb-2 text-black">{t('glam_received')}:</p>
              <div className="flex items-center justify-center bg-gray-100 p-3 rounded-full shadow-inner">
                <span className="font-bold text-3xl mr-2 text-black">{glamReward}</span>
                <img
                  src="/icons/glam.svg"
                  alt={t('glam')}
                  className="w-10 h-10 animate-pulse"
                />
              </div>
            </div>
          )}

          {/* Кнопка возврата */}
          <button
            onClick={handleClose}
            className="w-full bg-[#6a6a6a] hover:bg-[#555] text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center transition-colors mt-6"
          >
            <svg 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg" 
              className="mr-2"
            >
              <path 
                d="M20 12H4M4 12L10 18M4 12L10 6" 
                stroke="white" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
            </svg>
            {t('back')}
          </button>
        </div>
      </div>
    </div>
  );
};