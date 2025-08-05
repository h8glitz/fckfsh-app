import React, { useState } from "react";
import { useSettings } from "../../context/SettingsContext";

// Пример данных для предметов в паках (те же, что и в Shop.jsx)
const packItems = {
  "CARD PACK": [
    { image: "/icons/T-shirt.png", rarity: "COMMON" },
    { image: "/icons/T-shirt.png", rarity: "RARE" },
    { image: "/icons/T-shirt.png", rarity: "EPIC" },
    { image: "/icons/T-shirt.png", rarity: "MYTHIC" },
  ],
  "AVATAR PACK": [
    { image: "/icons/avatar-item.png", rarity: "COMMON" },
    { image: "/icons/avatar-hair.png", rarity: "RARE" },
    { image: "/icons/avatar-face.png", rarity: "EPIC" },
  ],
  "GOLD PACK": [
    { image: "/icons/golden-item.png", rarity: "RARE" },
    { image: "/icons/legendary-item.png", rarity: "MYTHIC" },
  ]
};

const ItemCard = ({ id, image, title, description, price, isFree, buttonText, onPurchase, rarity, onBuy, currency = "coins" }) => {
  const { language } = useSettings();
  const [isPackOpening, setIsPackOpening] = useState(false);
  const [packRarity, setPackRarity] = useState('COMMON');
  const [rewardItem, setRewardItem] = useState(null);
  const isPackByName = title && title.toUpperCase().includes("PACK");

  // Функция для получения случайного предмета на основе редкости
  const getRandomItem = (title) => {
    const packType = title.toUpperCase();
    const items = packItems[packType] || packItems["CARD PACK"];
    
    // Рассчитываем редкость
    const rarities = ['COMMON', 'RARE', 'EPIC', 'MYTHIC'];
    const weights = [60, 30, 8, 2]; // веса в процентах
    
    const random = Math.random() * 100;
    let sum = 0;
    let selectedRarity = 'COMMON';
    
    for (let i = 0; i < rarities.length; i++) {
      sum += weights[i];
      if (random <= sum) {
        selectedRarity = rarities[i];
        break;
      }
    }
    
    // Находим предметы с выбранной редкостью
    const itemsWithRarity = items.filter(item => item.rarity === selectedRarity);
    
    // Если нет предметов с такой редкостью, берем любой доступный предмет
    if (itemsWithRarity.length === 0) {
      return items[Math.floor(Math.random() * items.length)];
    }
    
    // Возвращаем случайный предмет из отфильтрованных
    return itemsWithRarity[Math.floor(Math.random() * itemsWithRarity.length)];
  };

  const handleOpenPack = () => {
    if (isPackByName) {
      const item = getRandomItem(title);
      setPackRarity(item.rarity);
      setRewardItem(item);
      setIsPackOpening(true);
    }
  };

  const getRarityClass = (rarity) => {
    switch (rarity ? rarity.toUpperCase() : '') {
      case 'COMMON':
        return 'bg-gradient-to-r from-gray-400 to-gray-600';
      case 'RARE':
        return 'bg-gradient-to-r from-blue-400 to-blue-600';
      case 'EPIC':
        return 'bg-gradient-to-r from-purple-500 to-indigo-800';
      case 'MYTHIC':
        return 'bg-gradient-to-r from-red-500 to-red-700';
      default:
        return 'bg-gradient-to-r from-gray-400 to-gray-600';
    }
  };

  // Определение иконки валюты на основе типа
  const getCurrencyIcon = () => {
    if (currency === "donate_coins") {
      return "/icons/saphire.svg"; // Иконка сапфиров
    }
    return "/icons/glam.svg"; // Иконка глэмов по умолчанию
  };

  // Определение стиля кнопки в зависимости от валюты
  const getButtonStyle = () => {
    // Используем одинаковый серый стиль для всех кнопок, независимо от валюты
    return "bg-[#555] text-white hover:bg-[#424242]"; // Серый стиль для всех кнопок
  };

  const handlePurchase = () => {
    let message;
    if (language === 'ru') {
      const currencyName = currency === 'donate_coins' ? 'сапфиров' : 'глэмов';
      message = `Вы уверены, что хотите купить ${title} за ${price} ${currencyName}?`;
    } else {
      const currencyName = currency === 'donate_coins' ? 'sapphires' : 'glams';
      message = `Are you sure you want to buy ${title} for ${price} ${currencyName}?`;
    }

    const tg = window.Telegram.WebApp;
    if (tg && tg.showConfirm) {
        tg.showConfirm(message, (confirmed) => {
            if (confirmed) {
                if (onBuy) {
                    onBuy();
                } else if (onPurchase) {
                    onPurchase(id, currency);
                }
            }
        });
    } else {
        // Fallback для окружения без Telegram WebApp
        if (confirm(message)) {
            if (onBuy) {
                onBuy();
            } else if (onPurchase) {
                onPurchase(id, currency);
            }
        }
    }
  };
 
  return (
    <>
      <div className="flex items-stretch justify-between bg-[#f9f9f9] rounded-2xl shadow-md w-[calc(100%-40px)] mx-auto my-3 h-[155px]">
        <div className="w-1/3 rounded-l-2xl rounded-r-xl bg-[#dededf] overflow-hidden">
          <img src={image} alt={title} className="w-full h-full object-cover" />
        </div>

        <div className="flex flex-col w-2/3 p-3">
          <div className="mb-2">
            <h2 className="flex items-center text-lg font-extrabold text-[#353535]">
              {title}
              {!isPackByName && (
                <span className={`flex-grow h-1 ml-2 rounded ${getRarityClass(rarity)}`} />
              )}
            </h2>
            {description && (
              <p className="text-sm font-light text-gray-600 mt-1 flex-shrink overflow-y-auto">
                {typeof description === 'string' 
                  ? description.split('\\n').map((line, index, array) => (
                      <React.Fragment key={index}>
                        {line}
                        {index < array.length - 1 && <br />}
                      </React.Fragment>
                    ))
                  : ''}
              </p>
            )}
          </div>

          {isFree ? (
            <div className="flex justify-end mt-auto">
              <button 
                className="w-1/2 bg-[#555] text-white rounded-full px-4 py-2 font-bold hover:bg-[#444]"
                onClick={onBuy || handleOpenPack}
              >
                {buttonText || "Получить"}
              </button>
            </div>
          ) : (
            <div className="flex justify-end mt-auto">
              <button
                onClick={handlePurchase}
                className={`flex items-center ${getButtonStyle()} px-3 py-1 rounded-full font-bold transition-transform duration-200 hover:scale-105`}
              >
                <img src={getCurrencyIcon()} alt={currency === "donate_coins" ? "Сапфиры" : "Глэмы"} className="w-5 h-5 mr-1" />
                {price}
              </button>
            </div>
          )}
        </div>
      </div>

    </>
  );
};

export default ItemCard;
