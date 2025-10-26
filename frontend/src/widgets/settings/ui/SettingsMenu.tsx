import React, { useEffect } from 'react';
import { useSettings } from '@/features/app-settings';
// @ts-ignore - temporary until i18n migration
import { useTranslation } from '@/utils/i18n';
import { SettingsMenuProps } from '../model/types';

const CircleButton: React.FC<{
  icon: string;
  onClick?: () => void;
  active?: boolean;
}> = ({ icon, onClick, active = true }) => (
  <div
    onClick={onClick}
    className={`w-20 h-20 rounded-full flex justify-center items-center cursor-pointer ${
      active ? 'bg-[#333333]' : 'bg-[#10]'
    }`}
    style={{ boxShadow: '0px 2px 4px rgba(0,0,0,0.1)' }}
  >
    <img src={icon || '/placeholder.svg'} width="28" height="28" alt="" />
  </div>
);

export const SettingsMenu: React.FC<SettingsMenuProps> = ({ onClose }) => {
  const { theme, setTheme, language, setLanguage, soundOn, setSoundOn } = useSettings();
  const { t } = useTranslation();

  const handleHelpClick = () => {
    window.open('https://t.me/fckfshhelps_bot', '_blank');
  };

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    // Показываем кнопку "назад" и настраиваем ее на закрытие настроек
    tg.BackButton.show();
    tg.BackButton.onClick(onClose);

    // При размонтировании компонента удаляем обработчик
    return () => {
      tg.BackButton.offClick(onClose);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50" style={{ backgroundColor: '#e9e9e9' }}>
      <div className="absolute top-6 left-6"></div>
      <div className="flex flex-col items-center pt-40 pb-20 h-full">
        <h2 className="text-3xl font-bold mb-10 text-[#333333]">{t('settings')}</h2>

        <div className="flex gap-6 mb-8 ">
          <CircleButton
            icon="/icons/settings_sound.svg"
            onClick={() => setSoundOn(!soundOn)}
            active={soundOn}
          />
          <CircleButton icon="/icons/settings_vibration.svg" />
          <CircleButton icon="/icons/settings_animation.svg" />
        </div>

        <div className="w-80 h-20 mb-6 bg-[#e0e0e0] rounded-full overflow-hidden flex">
          <button
            className={`w-1/2 h-full flex items-center justify-center gap-2 p-4 text-lg font-medium ${
              theme === 'light' ? 'bg-[#333333] text-[#666666]' : 'bg-transparent text-[#666666]'
            }`}
            onClick={() => setTheme('light')}
          >
            <img src="/icons/settings_light.svg" width="20" height="20" alt="" />
            {t('lightTheme')}
          </button>
          <button
            className={`w-1/2 h-full flex items-center justify-center gap-2 p-4 text-lg font-medium ${
              theme === 'dark' ? 'bg-[#333333] text-[#666666]' : 'bg-transparent text-[#666666]'
            }`}
            onClick={() => setTheme('dark')}
          >
            <img src="/icons/settings_dark.svg" width="20" height="20" alt="" />
            {t('darkTheme')}
          </button>
        </div>

        <div className="w-80 h-20 mb-8 bg-[#e0e0e0] rounded-full overflow-hidden flex">
          <button
            className={`w-1/2 h-full flex items-center justify-center gap-2 p-4 text-lg font-medium ${
              language === 'ru' ? 'bg-[#333333] text-[#666666]' : 'bg-transparent text-[#666666]'
            }`}
            onClick={() => setLanguage('ru')}
          >
            {t('russian')}
          </button>
          <button
            className={`w-1/2 h-full flex items-center justify-center gap-2 p-4 text-lg font-medium ${
              language === 'en' ? 'bg-[#333333] text-[#666666]' : 'bg-transparent text-[#666666]'
            }`}
            onClick={() => setLanguage('en')}
          >
            {t('english')}
          </button>
        </div>

        <button
          className="w-80 h-20 bg-[#333333] text-[#666666] rounded-full text-lg font-medium flex items-center justify-center gap-3"
          onClick={handleHelpClick}
        >
          <img src="/icons/settings_help.svg" width="24" height="24" alt="" />
          {t('help')}
        </button>
      </div>
    </div>
  );
};
