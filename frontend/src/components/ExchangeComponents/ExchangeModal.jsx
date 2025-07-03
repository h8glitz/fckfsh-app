import React from "react";
import { useTranslation } from "../../utils/i18n";

const ExchangeModal = ({ 
  selectedMyItem, 
  selectedPlayerItem, 
  handleOpenMyInventory, 
  handleOpenPlayerInventory, 
  handleSubmitExchange, 
  handleCloseModal,
  isSubmitting 
}) => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black opacity-50" onClick={handleCloseModal}></div>
      <div className="w-[320px] bg-[#f1f1f1] rounded-3xl p-6 relative z-10 shadow-lg flex flex-col items-center">
        {/* Заголовок */}
        <h2 className="text-2xl font-bold mb-5">{t("exchange.title")}</h2>
        
        {/* Выбор вещи для обмена */}
        <div className="w-full mb-4">
          <p className="text-center font-medium mb-3" dangerouslySetInnerHTML={{__html: t("exchange.chooseGive")}} />
          <div className="flex flex-col items-center">
            <div 
              className="bg-white rounded-xl w-[60%]  flex items-center justify-center h-[150px] cursor-pointer"
              onClick={handleOpenMyInventory}
            >
              {selectedMyItem ? (
                <div className="w-[100%] h-[100%] rounded-lg flex items-center justify-center">
                  <img src={selectedMyItem.image} alt={selectedMyItem.name} className="w-[80%] h-[80%] object-contain" />
                </div>
              ) : (
                <button className="text-gray-400 font-medium">{t("exchange.chooseItem")}</button>
              )}
            </div>
            {selectedMyItem && (
              <p className="text-sm text-[#424242] font-gill-bold mt-2">{selectedMyItem.name}</p>
            )}
          </div>
        </div>
        
        {/* Выбор вещи, которую хотите получить */}
        <div className="w-full mb-6">
          <p className="text-center font-medium mb-3" dangerouslySetInnerHTML={{__html: t("exchange.chooseGet")}} />
          <div className="flex flex-col items-center">
            <div 
              className="bg-white rounded-xl w-[60%]  flex items-center justify-center h-[150px] cursor-pointer"
              onClick={handleOpenPlayerInventory}
            >
              {selectedPlayerItem ? (
                <div className="w-[100%] h-[100%] rounded-lg flex items-center justify-center">
                  <img src={selectedPlayerItem.image} alt={selectedPlayerItem.name} className="w-[80%] h-[80%] object-contain" />
                </div>
              ) : (
                <button className="text-gray-400 font-medium">{t("exchange.chooseItem")}</button>
              )}
            </div>
            {selectedPlayerItem && (
              <p className="text-sm text-[#424242] font-gill-bold mt-2">{selectedPlayerItem.name}</p>
            )}
          </div>
        </div>
        
        {/* Кнопки */}
        <div className="flex w-full gap-4">
          <button 
            className="w-1/2 bg-white text-[#424242] font-bold py-2 rounded-full hover:bg-gray-100 transition-colors"
            onClick={handleCloseModal}
          >
            {t("exchange.cancel")}
          </button>
          <button 
            className={`w-1/2 ${selectedMyItem && selectedPlayerItem && !isSubmitting ? 'bg-[#424242] text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'} font-bold py-2 rounded-full transition-colors`}
            onClick={handleSubmitExchange}
            disabled={!selectedMyItem || !selectedPlayerItem || isSubmitting}
          >
            {isSubmitting ? t("exchange.sending") : t("exchange.exchange")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExchangeModal; 