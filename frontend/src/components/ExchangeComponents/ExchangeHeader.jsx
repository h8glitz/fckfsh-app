import React from "react";
import { useTranslation } from "../../utils/i18n";

const ExchangeHeader = ({ 
  showPlayerSelect, 
  isToggled, 
  handleToggleExchange, 
  handleBackButton, 
  searchText, 
  handlePlayerSearch 
}) => {
  const { t } = useTranslation();
  return (
    <div className="flex justify-between items-center w-full px-4 md:max-w-[500px] absolute top-[20px] left-1/2 transform -translate-x-1/2 pt-[70px]">

      
      {showPlayerSelect ? (
        <div className="flex-grow relative mx-2 max-w-full">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <img src="/icons/search_player.svg" alt="Search" className="w-5 h-5" />
          </div>
          <input
            type="text"
            className="bg-[#e0e0e0] w-full py-2 pl-12 pr-4 rounded-full text-gray-700 focus:outline-none"
            placeholder={t("exchange.searchPlaceholder")}
            onChange={handlePlayerSearch}
            value={searchText}
          />
        </div>
      ) : (
        <div className="flex-grow text-center text-[28px] font-gill-bold text-black ml-[35px]">
          {t("exchange.title")}
        </div>
      )}
      
      {!showPlayerSelect && (
        <div
          className={`w-10 h-5 rounded-full cursor-pointer transition-colors duration-300 ${
            isToggled ? "bg-[#4a4a4a]" : "bg-[#bdbdbd]"
          } relative flex-shrink-0`}
          onClick={handleToggleExchange}
        >
          <div
            className={`w-[18px] h-[18px] bg-white rounded-full absolute top-[1px] transition-all duration-300 ${
              isToggled ? "left-[20px]" : "left-[2px]"
            }`}
          />
        </div>
      )}
    </div>
  );
};

export default ExchangeHeader; 