import React, { useState, useEffect } from 'react';
import { IconWithLabel } from './IconWithLabel';

interface AvatarEditorProps {
  onClose: () => void;
  lightingControl: React.ReactElement;
  t: (key: string) => string;
}

export const AvatarEditor: React.FC<AvatarEditorProps> = ({ onClose, lightingControl, t }) => {
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const closeLightingPanel = () => {
    setActiveTool(null);
  };

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    // Обработчик кнопки "назад"
    const handleBackButton = () => {
      // Если открыта панель освещения, сначала закрываем её
      if (activeTool === 'light') {
        closeLightingPanel();
      } else {
        // Иначе закрываем редактор аватара
        onClose();
      }
    };

    // Показываем кнопку "назад" и настраиваем обработчик
    tg.BackButton.show();
    tg.BackButton.onClick(handleBackButton);

    // При размонтировании компонента удаляем обработчик
    return () => {
      tg.BackButton.offClick(handleBackButton);
    };
  }, [activeTool, onClose]);

  return (
    <div className="min-h-screen w-full flex flex-col bg-transparent">
      <div className="relative text-center w-full py-md text-lg font-bold pt-[80px]">
        <span className="text-neutral-900 text-[28px] font-gill-bold">{t('avatar')}</span>
      </div>

      {/* Кнопки управления аватаром (только "Освещение" справа) */}
      <div className="absolute top-1/2 right-md transform -translate-y-1/2 flex flex-col gap-lg z-20">
        <div
          className="flex flex-col items-center text-neutral-900 text-sm cursor-pointer"
          onClick={() => setActiveTool(activeTool === 'light' ? null : 'light')}
        >
          <div
            className={`w-[56px] h-[56px] bg-neutral-900 rounded-full flex justify-center items-center shadow-medium ${activeTool === 'light' ? 'ring-2 ring-white' : ''}`}
          >
            <img src="/icons/light.svg" alt={t('lighting')} className="w-[40px] h-[40px]" />
          </div>
          <span className="mt-xs text-text-inverse text-xs">{t('lighting')}</span>
        </div>
      </div>

      {/* Панель управления освещением */}
      {activeTool === 'light' && lightingControl && (
        <div className="absolute z-30 top-[80px] right-[80px]">
          {lightingControl}
        </div>
      )}

      {/* Кнопка закрытия */}
     
    </div>
  );
};
