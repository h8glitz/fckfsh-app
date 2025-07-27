import React, { useState, useEffect } from "react";
import Header from "./HeaderShop";
import Timer from "./Timer";
import ItemCard from "./ItemCards";
import SapphireCard from "./SapphireCard";
import { shopService } from "../../services/api";
import Loading from "../Loading";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { useTranslation } from "../../utils/i18n";

// Пакеты сапфиров для покупки за Telegram Stars
const sapphirePacks = [
  { id: "s1", image: "/icons/sapphire/x20.svg", amount: 20, price: "49" },
  { id: "s2", image: "/icons/sapphire/x50.svg", amount: 50, price: "99" },
  { id: "s3", image: "/icons/sapphire/x100.svg", amount: 100, price: "159" },
  { id: "s4", image: "/icons/sapphire/x150.svg", amount: 150, price: "229" },
  { id: "s5", image: "/icons/sapphire/x200.svg", amount: 200, price: "299" },
  { id: "s6", image: "/icons/sapphire/x500.svg", amount: 500, price: "499" },
  { id: "s7", image: "/icons/sapphire/x700.svg", amount: 700, price: "699" },
  { id: "s8", image: "/icons/sapphire/x1000.svg", amount: 1000, price: "899" },
  { id: "s9", image: "/icons/sapphire/x3000.svg", amount: 3000, price: "1999" },
];

// Резервные данные на случай ошибки
const mockShopItems = {
  glamItems: [
    { id: "g1", name: "Стильная футболка", description: "Уникальная футболка для твоего персонажа", price: 150, rarity: "rare", image: "/icons/T-shirt.png" },
    { id: "g2", name: "Модные джинсы", description: "Трендовые джинсы для особого стиля", price: 200, rarity: "uncommon", image: "/icons/T-shirt.png" },
    { id: "g3", name: "Кепка Supreme", description: "Эксклюзивная кепка для твоего образа", price: 100, rarity: "common", image: "/icons/T-shirt.png" },
    { id: "g4", name: "Стильные кроссовки", description: "Модные кроссовки для городских прогулок", price: 250, rarity: "epic", image: "/icons/T-shirt.png" },
  ],
  sapphireItems: [
    { id: "s1", name: "FASHION KILLA", description: "Эксклюзивный предмет премиум-класса", price: 50, rarity: "legendary", image: "/icons/T-shirt.png", currency: "donate_coins" },
  ]
};


const Shop = () => {
  const { user, updateUser } = useAuth();
  const { getUserBalance } = useData();
  const [glamItems, setGlamItems] = useState([]);
  const [sapphireItems, setSapphireItems] = useState([]);
  const [shopPacks, setShopPacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPack, setSelectedPack] = useState(null);
  const [showPackAnimation, setShowPackAnimation] = useState(false);
  const [packContents, setPackContents] = useState([]);
  const [nextUpdateTime, setNextUpdateTime] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { t } = useTranslation();

  // Загрузка товаров из API
  const fetchShopItems = async () => {
    try {
      setLoading(true);
      
      // Получаем товары и паки через API
      const items = await shopService.getShopItems();
      const shopStatus = await shopService.getShopStatus();
      if (shopStatus && shopStatus.nextUpdateTime) {
        setNextUpdateTime(shopStatus.nextUpdateTime);
      }
      
      // Фильтруем товары по валюте
      const glamItemsList = [];
      const sapphireItemsList = [];
      
      if (items && Array.isArray(items)) {
        items.forEach(shopItem => {
          // Извлекаем данные из вложенного объекта item
          const itemData = shopItem.item;
          if (!itemData) return; // Пропускаем, если нет данных о предмете
          
          // Исправленный способ обработки путей к изображениям
          let imageUrl = itemData.image;
          // Если путь начинается с /uploads/, то мы не добавляем базовый URL
          if (imageUrl && !imageUrl.startsWith('/icons/')) {
            // Убираем лишний слеш в начале, если он есть
            imageUrl = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
          }
          
          const processedItem = {
            id: shopItem.id,
            itemId: shopItem.itemId,
            name: itemData.name,
            description: itemData.description,
            image: imageUrl,
            rarity: itemData.rarity,
            type: itemData.type,
            price: shopItem.price,
            priceType: shopItem.priceType
          };
          
          // Распределяем товары в зависимости от валюты
          if (shopItem.priceType === "donate_coins") {
            // Элементы за сапфиры (donate_coins)
            sapphireItemsList.push({
              ...processedItem,
              currency: "donate_coins" // Явно указываем валюту
            });
          } else {
            // Элементы за глэмы (coins)
            glamItemsList.push({
              ...processedItem,
              currency: "coins" // Явно указываем валюту
            });
          }
        });
      }
      
      // Ограничиваем количество товаров (1 за сапфиры, 4 за глэмы)
      setSapphireItems(sapphireItemsList.slice(0, 1));
      setGlamItems(glamItemsList.slice(0, 4));
      
    } catch (err) {
      console.error("Ошибка при загрузке товаров:", err);
      setError("Не удалось загрузить товары. Пожалуйста, попробуйте позже.");
    } finally {
      setLoading(false);
    }
  };

  // Функция для обновления товаров админом
  const handleAdminRefresh = async () => {
    try {
      setIsRefreshing(true);
      // Вызываем API для обновления товаров на сервере
      await shopService.adminRefreshShopItems();
      // После успешного обновления на сервере загружаем новые данные
      await fetchShopItems();
    } catch (err) {
      console.error("Ошибка при обновлении товаров:", err);
      alert("Ошибка при обновлении товаров: " + err.message);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchShopItems();
  }, []);

  // Обработка покупки предмета
  const handlePurchaseItem = async (itemId, currency) => {
    try {
      if (!user) {
        alert("Необходимо авторизоваться для совершения покупки");
        return;
      }
      
      // Находим предмет, чтобы проверить цену и валюту
      let selectedItem = null;
      let currencyType = currency || "coins"; // По умолчанию глэмы (coins)
      
      // Проверяем в обоих списках товаров
      const glamItem = glamItems.find(item => item.id === itemId);
      const sapphireItem = sapphireItems.find(item => item.id === itemId);
      
      if (glamItem) {
        selectedItem = glamItem;
        currencyType = "coins";
      } else if (sapphireItem) {
        selectedItem = sapphireItem;
        currencyType = "donate_coins";
      }
      
      if (!selectedItem) {
        alert("Товар не найден");
        return;
      }
      
      const itemPrice = selectedItem.price;
      
      // Проверка наличия достаточного количества валюты
      if (currencyType === "coins" && user.coins < itemPrice) {
        alert("Недостаточно глэмов для покупки");
        return;
      }
      
      if (currencyType === "donate_coins" && user.donate_coins < itemPrice) {
        alert("Недостаточно сапфиров для покупки");
        return;
      }

      // Передаем itemId из выбранного предмета и дополнительный параметр currencyType
      const result = await shopService.purchaseItem(selectedItem.itemId, 1, currencyType);
      
      // Обновляем баланс пользователя
      if (result.success) {
        alert("Товар успешно куплен!");
        
        // Обновляем баланс пользователя в контексте
        if (currencyType === "coins") {
          updateUser({ ...user, coins: result.newBalance || (user.coins - itemPrice) });
        } else {
          updateUser({ ...user, donate_coins: result.newBalance || (user.donate_coins - itemPrice) });
        }
        
        // Принудительное обновление баланса из API
        getUserBalance(true).catch(err =>
          console.warn('Ошибка обновления баланса пользователя:', err)
        );
        fetchShopItems(); // Перезагружаем список товаров
      } else {
        alert(result.message || "Произошла ошибка при покупке товара");
      }
      
    } catch (err) {
      console.error("Ошибка при покупке предмета:", err);
      alert("Не удалось совершить покупку. Попробуйте позже.");
    }
  };
  // Показываем загрузку
  if (loading) {
    return <Loading onLoadingComplete={() => setLoading(false)} />;
  }

  return (
    <div className="h-screen w-full bg-[#e6e6e6] flex flex-col items-center">
      <Header />
      <div className="w-full max-w-[600px] flex-1 overflow-y-auto pb-28 pt-4" 
        style={{ 
          WebkitOverflowScrolling: 'touch', 
          touchAction: 'pan-y',
          overscrollBehavior: 'contain'
        }}>
        {/* Таймер обновления товаров */}
        {nextUpdateTime && (
          <div className="flex items-center justify-center">
            <Timer
              updateText={t("shop.updateIn")}
              endTime={nextUpdateTime}
              onTimerEnd={() => window.location.reload()} // Перезагрузка страницы при истечении таймера
            />
            {user && user.role === 'admin' && (
              <button
                onClick={handleAdminRefresh}
                disabled={isRefreshing}
                className={`ml-2 p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-400 ${
                  isRefreshing 
                    ? 'bg-gray-300 cursor-not-allowed' 
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
                title={t("shop.manualUpdate")}
              >
                <img 
                  src="/icons/refresh.svg" 
                  alt="Обновить" 
                  className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} 
                />
              </button>
            )}
          </div>
        )}

        {/* Товары за сапфиры (FASHION KILLA) */}
        {sapphireItems.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">{t("shop.exclusiveSapphires")}</h2>
            {sapphireItems.map((item) => (
              <ItemCard
                key={item.id}
                id={item.id}
                image={item.image}
                title={item.name}
                description={item.description}
                price={item.price}
                rarity={item.rarity}
                currency="donate_coins"
                onPurchase={() => handlePurchaseItem(item.id, "donate_coins")}
              />
            ))}
          </div>
        )}

        {/* Товары за глэмы */}
        {glamItems.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">{t("shop.itemsForGlams")}</h2>
            {glamItems.map((item) => (
              <ItemCard
                key={item.id}
                id={item.id}
                image={item.image}
                title={item.name}
                description={item.description}
                price={item.price}
                rarity={item.rarity}
                currency="coins"
                onPurchase={() => handlePurchaseItem(item.id, "coins")}
              />
            ))}
          </div>
        )}
        {/* Сапфиры */}
        <div className="mt-16 px-[20px] pb-8">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">{t("shop.sapphires")}</h2>
          <div className="grid grid-cols-3" style={{ gap: '1.75rem 0.75rem' }}>
            {sapphirePacks.map((pack) => (
              <SapphireCard
                key={pack.id}
                id={pack.id}
                image={pack.image}
                amount={pack.amount}
                price={pack.price}
              />
            ))}
          </div>
        </div>

        {/* Сообщение об ошибке, если есть */}
        {error && (
          <div className="my-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
