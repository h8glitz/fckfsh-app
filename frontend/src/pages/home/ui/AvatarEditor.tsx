import React, { useState } from 'react';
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

  return (
    <div className="min-h-screen w-full flex flex-col bg-transparent">
      <div className="relative text-center w-full py-4 text-lg font-bold pt-[80px]">
        <span className="text-black text-[28px] font-gill-bold">{t("avatar")}</span>
      </div>

      {/* Кнопки управления аватаром (только "Освещение" справа) */}
      <div className="absolute top-1/2 right-4 transform -translate-y-1/2 flex flex-col gap-6 z-20">
        <div 
          className="flex flex-col items-center text-black text-sm cursor-pointer"
          onClick={() => setActiveTool(activeTool === 'light' ? null : 'light')}
        >
          <div className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md ${activeTool === 'light' ? 'ring-2 ring-white' : ''}`}>
            <img src="/icons/light.svg" alt={t("lighting")} className="w-10 h-10" />
          </div>
          <span className="mt-1 text-white text-xs">{t("lighting")}</span>
        </div>
      </div>
      
      {/* Панель управления освещением */}
      {activeTool === 'light' && lightingControl && (
        <div className="absolute z-30" style={{ top: '80px', right: '80px' }}>
          {lightingControl}
        </div>
      )}

      {/* Кнопка закрытия */}
      <button
        onClick={onClose}
        className="absolute top-4 left-4 z-30 w-12 h-12 bg-black rounded-full flex items-center justify-center shadow-md hover:bg-gray-800 transition-colors"
      >
        <span className="text-white text-2xl">×</span>
      </button>
    </div>
  );
};