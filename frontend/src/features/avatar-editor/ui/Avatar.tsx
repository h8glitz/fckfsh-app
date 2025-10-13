import React, { useState } from 'react';
import { AvatarProps } from '../model/types';
// @ts-ignore - temporary until i18n migration
import { useTranslation } from '@/utils/i18n';

// Компонент IconWithLabel для управления аватаром
const IconWithLabel: React.FC<{ 
  label: string; 
  icon: string; 
  isActive?: boolean; 
  onClick: () => void 
}> = ({ label, icon, isActive, onClick }) => (
  <div 
    className="flex flex-col items-center text-black text-sm cursor-pointer"
    onClick={onClick}
  >
    <div className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md ${isActive ? 'ring-2 ring-white' : ''}`}>
      <img src={icon} alt={label} className="w-10 h-10" />
    </div>
    <span className="mt-1 text-white text-xs">{label}</span>
  </div>
);

export const Avatar: React.FC<AvatarProps> = ({ onClose, lightingControl }) => {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const { t } = useTranslation();
  
  // Функция для закрытия панели освещения
  const closeLightingPanel = () => {
    setActiveTool(null);
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-transparent">
      <div className="relative text-center w-full py-4 text-lg font-bold pt-[80px]">
        <span className="text-black text-[28px] font-gill-bold">{t("avatar")}</span>
      </div>

      {/* Кнопки управления аватаром (только "Освещение" справа) */}
      <div className="absolute top-1/2 right-4 transform -translate-y-1/2 flex flex-col gap-6 z-20">
        <IconWithLabel 
          label={t("lighting")}
          icon="/icons/light.svg" 
          isActive={activeTool === 'light'}
          onClick={() => setActiveTool(activeTool === 'light' ? null : 'light')}
        />
      </div>
      
      {/* Панель управления освещением, появляется при активации инструмента освещения */}
      {activeTool === 'light' && lightingControl && (
        <div className="absolute z-30" style={{ top: '80px', right: '80px' }}>
          {React.cloneElement(lightingControl, { onClose: closeLightingPanel })}
        </div>
      )}
    </div>
  );
};