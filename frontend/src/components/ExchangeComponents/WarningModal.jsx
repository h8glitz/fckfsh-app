import React from "react";
import { useTranslation } from "../../utils/i18n";

const WarningModal = ({ onClose, onForceDisable }) => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black opacity-50" onClick={onClose}></div>
      <div className="w-[320px] bg-[#f1f1f1] rounded-3xl p-6 relative z-10 shadow-lg flex flex-col items-center">
        <h2 className="text-2xl font-bold mb-4 text-center">{t('exchange.warningTitle')}</h2>
        
        <div className="text-center mb-6">
          <p className="mb-2">{t('exchange.warningText1')}</p>
          <p>{t('exchange.warningText2')}</p>
        </div>
        
        <div className="flex flex-col gap-3 w-full">
          <button 
            className="bg-[#333] text-white font-bold py-3 px-4 rounded-full w-full"
            onClick={onClose}
          >
            {t('exchange.ok')}
          </button>
          
          {onForceDisable && (
            <button 
              className="bg-red-500 text-white font-bold py-3 px-4 rounded-full w-full"
              onClick={onForceDisable}
            >
              {t('exchange.forceDisable') || 'Отключить принудительно'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WarningModal;