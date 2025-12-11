import React, { useEffect, useState } from 'react';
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
      active ? 'bg-settings-circle-active' : 'bg-settings-circle-inactive'
    }`}
    style={{ boxShadow: '0px 2px 4px rgba(0,0,0,0.1)' }}
  >
    <img 
      src={icon || '/placeholder.svg'} 
      width="28" 
      height="28" 
      alt="" 
      className={active ? 'settings-circle-icon-active' : 'settings-circle-icon-inactive'}
    />
  </div>
);

// Модалка предупреждения о частичном переводе
const LanguageWarningModal: React.FC<{
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ isOpen, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]" onClick={onCancel}>
      <div className="bg-bg-surface w-[85%] max-w-xs rounded-2xl p-5" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-['gill-bold'] text-text-primary text-center mb-3">⚠️ Внимание / Warning</h3>
        
        <div className="space-y-3 mb-5">
          <p className="text-sm text-text-secondary text-center">
            Приложение переведено частично. Некоторые элементы интерфейса могут отображаться на русском языке.
          </p>
          <p className="text-sm text-text-secondary text-center">
            The app is partially translated. Some interface elements may be displayed in Russian.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 bg-bg-secondary text-text-primary font-['gill-bold'] py-2.5 rounded-full text-sm"
          >
            Отмена
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-ui-modal-header text-text-inverse font-['gill-bold'] py-2.5 rounded-full text-sm"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export const SettingsMenu: React.FC<SettingsMenuProps> = ({ onClose }) => {
  const { theme, setTheme, language, setLanguage, soundOn, setSoundOn } = useSettings();
  const { t } = useTranslation();
  
  const [isLanguageWarningOpen, setIsLanguageWarningOpen] = useState(false);

  const handleHelpClick = () => {
    window.open('https://t.me/fckfshhelps_bot', '_blank');
  };

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton || !onClose) return;

    // Показываем кнопку "назад" и настраиваем ее на закрытие настроек
    tg.BackButton.show();
    tg.BackButton.onClick(onClose);

    // При размонтировании компонента удаляем обработчик
    return () => {
      if (onClose) {
        tg.BackButton.offClick(onClose);
      }
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-settings-page-bg">
      <div className="absolute top-6 left-6"></div>
      <div className="flex flex-col items-center pt-40 pb-20 h-full">
        <h2 className="text-3xl font-gill-bold mb-10 text-text-primary">{t('settings')}</h2>

        <div className="flex gap-6 mb-8 ">
          <CircleButton
            icon="/icons/settings_sound.svg"
            onClick={() => setSoundOn(!soundOn)}
            active={soundOn}
          />
          <CircleButton icon="/icons/settings_vibration.svg" />
          <CircleButton icon="/icons/settings_animation.svg" />
        </div>

        <div className="w-80 h-20 mb-6 bg-ui-divider rounded-full overflow-hidden flex">
          <button
            className={`w-1/2 h-full flex items-center justify-center gap-2.5 px-2 text-lg font-medium ${
              theme === 'light' ? 'bg-settings-tab-active-bg text-settings-tab-active-text' : 'bg-settings-tab-inactive-bg text-settings-tab-inactive-text'
            }`}
            onClick={() => setTheme('light')}
          >
            <img 
              src="/icons/settings_light.svg" 
              width="20" 
              height="20" 
              alt="" 
              className={`flex-shrink-0 ${theme === 'light' ? 'settings-icon-active' : 'settings-icon-inactive'}`}
            />
            <span className="flex flex-col leading-tight text-center">
              <span>{t('lightTheme').split(' ')[0]}</span>
              <span>{t('lightTheme').split(' ')[1]}</span>
            </span>
          </button>
          <button
            className={`w-1/2 h-full flex items-center justify-center gap-2.5 px-2 text-lg font-medium ${
              theme === 'dark' ? 'bg-settings-tab-active-bg text-settings-tab-active-text' : 'bg-settings-tab-inactive-bg text-settings-tab-inactive-text'
            }`}
            onClick={() => setTheme('dark')}
          >
            <img 
              src="/icons/settings_dark.svg" 
              width="20" 
              height="20" 
              alt="" 
              className={`flex-shrink-0 ${theme === 'dark' ? 'settings-icon-active' : 'settings-icon-inactive'}`}
            />
            <span className="flex flex-col leading-tight text-center">
              <span>{t('darkTheme').split(' ')[0]}</span>
              <span>{t('darkTheme').split(' ')[1]}</span>
            </span>
          </button>
        </div>

        <div className="w-80 h-20 mb-8 bg-ui-divider rounded-full overflow-hidden flex">
          <button
            className={`w-1/2 h-full flex items-center justify-center gap-2 p-4 text-lg font-medium ${
              language === 'ru' ? 'bg-settings-tab-active-bg text-settings-tab-active-text' : 'bg-settings-tab-inactive-bg text-settings-tab-inactive-text'
            }`}
            onClick={() => setLanguage('ru')}
          >
            {t('russian')}
          </button>
          <button
            className={`w-1/2 h-full flex items-center justify-center gap-2 p-4 text-lg font-medium ${
              language === 'en' ? 'bg-settings-tab-active-bg text-settings-tab-active-text' : 'bg-settings-tab-inactive-bg text-settings-tab-inactive-text'
            }`}
            onClick={() => {
              if (language !== 'en') {
                setIsLanguageWarningOpen(true);
              }
            }}
          >
            {t('english')}
          </button>
        </div>

        <button
          className="w-80 h-20 bg-settings-tab-inactive-bg text-settings-help-text rounded-full text-lg font-medium flex items-center justify-center gap-3"
          onClick={handleHelpClick}
        >
          <img src="/icons/settings_help.svg" width="24" height="24" alt="" />
          {t('help')}
        </button>
      </div>

      <LanguageWarningModal
        isOpen={isLanguageWarningOpen}
        onConfirm={() => {
          setLanguage('en');
          setIsLanguageWarningOpen(false);
        }}
        onCancel={() => setIsLanguageWarningOpen(false)}
      />
    </div>
  );
};
