import React, { useState, useEffect, Fragment } from 'react';
import { shopService } from '@/services/api';
import { Loading } from '@/shared/ui/loading';
import { useAuth } from '@/features/auth';
import { useDataCache as useData } from '@/features/data-cache';
import { useTranslation } from '@/utils/i18n';

// Временные компоненты (раньше были в отдельных файлах)
const Timer = ({ updateText, endTime, onTimerEnd }: any) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(endTime).getTime();
      const distance = end - now;

      if (distance < 0) {
        setTimeLeft('00:00:00');
        if (onTimerEnd) onTimerEnd();
        clearInterval(interval);
      } else {
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeLeft(
          `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [endTime, onTimerEnd]);

  return (
    <div className="text-center text-sm text-gray-600 mb-4">
      {updateText}: {timeLeft}
    </div>
  );
};

const ItemCard = ({ id, image, title, description, price, rarity, currency, onPurchase }: any) => {
  const getRarityClass = (rarity: string) => {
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

  const getCurrencyIcon = () => {
    if (currency === 'donate_coins') {
      return '/icons/saphire.svg';
    }
    return '/icons/glam.svg';
  };

  return (
    <div className="flex items-stretch justify-between bg-[#f9f9f9] rounded-2xl shadow-md w-[calc(100%-40px)] mx-auto my-3 h-[155px]">
      <div className="w-1/3 rounded-l-2xl rounded-r-xl bg-[#dededf] overflow-hidden">
        <img src={image} alt={title} className="w-full h-full object-cover" />
      </div>

      <div className="flex flex-col w-2/3 p-3">
        <div className="mb-2">
          <h2 className="flex items-center text-lg font-extrabold text-[#353535]">
            {title}
            <span className={`flex-grow h-1 ml-2 rounded ${getRarityClass(rarity)}`} />
          </h2>
          {description && (
            <p className="text-sm font-light text-gray-600 mt-1 flex-shrink overflow-y-auto">
              {typeof description === 'string'
                ? description.split('\\n').map((line: string, index: number, array: string[]) => (
                    <Fragment key={index}>
                      {line}
                      {index < array.length - 1 && <br />}
                    </Fragment>
                  ))
                : ''}
            </p>
          )}
        </div>

        <div className="flex justify-end mt-auto">
          <button
            onClick={onPurchase}
            className="flex items-center bg-[#555] text-white hover:bg-[#424242] px-3 py-1 rounded-full font-bold transition-transform duration-200 hover:scale-105"
          >
            <img
              src={getCurrencyIcon()}
              alt={currency === 'donate_coins' ? 'Сапфиры' : 'Глэмы'}
              className="w-5 h-5 mr-1"
            />
            {price}
          </button>
        </div>
      </div>
    </div>
  );
};

const SapphireCard = ({ id, image, amount, price }: any) => (
  <div className="bg-white rounded-xl shadow-md px-[20px] py-[20px] flex flex-col items-center justify-between relative pb-6 w-full h-full">
    <img
      src={image || `/icons/sapphire/x${amount || 0}.svg`}
      alt={`${amount || 0} сапфиров`}
      className="w-16 h-16 object-contain mb-1"
    />
    <p className="text-sm font-semibold text-gray-800">x{amount || 0}</p>
    <button className="absolute -bottom-3 left-0 right-0 w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1.5 px-3 rounded-2xl leading-4 flex items-center justify-center">
      {price}
      <img src="/icons/stars.svg" alt="Звезды" className="w-4 h-4 ml-1" />
    </button>
  </div>
);

const HeaderShop = () => {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-50 flex bg-[#525252] items-center justify-between w-full py-4 px-4 backdrop-blur-md backdrop-saturate-150">
      <div className="w-10 h-10"></div>
      <h1 className="text-[28px] font-gill-bold text-white flex-grow text-center pt-[50px]">
        {t('shop.title')}
      </h1>
      <div className="w-10"></div>
    </header>
  );
};

// Пакеты сапфиров
const sapphirePacks = [
  { id: 's1', image: '/icons/sapphire/x20.svg', amount: 20, price: '49' },
  { id: 's2', image: '/icons/sapphire/x50.svg', amount: 50, price: '99' },
  { id: 's3', image: '/icons/sapphire/x100.svg', amount: 100, price: '159' },
  { id: 's4', image: '/icons/sapphire/x150.svg', amount: 150, price: '229' },
  { id: 's5', image: '/icons/sapphire/x200.svg', amount: 200, price: '299' },
  { id: 's6', image: '/icons/sapphire/x500.svg', amount: 500, price: '499' },
  { id: 's7', image: '/icons/sapphire/x700.svg', amount: 700, price: '699' },
  { id: 's8', image: '/icons/sapphire/x1000.svg', amount: 1000, price: '899' },
  { id: 's9', image: '/icons/sapphire/x3000.svg', amount: 3000, price: '1999' },
];

export const ShopPage: React.FC = () => {
  const { user } = useAuth();
  const { getUserBalance } = useData();
  const [glamItems, setGlamItems] = useState<any[]>([]);
  const [sapphireItems, setSapphireItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextUpdateTime, setNextUpdateTime] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [userBalance, setUserBalance] = useState<{ coins: number; donate_coins: number }>({
    coins: 0,
    donate_coins: 0,
  });
  const { t } = useTranslation();

  const fetchShopItems = async () => {
    try {
      setLoading(true);
      const items = await shopService.getShopItems();
      const shopStatus = await shopService.getShopStatus();

      if (shopStatus && shopStatus.nextUpdateTime) {
        setNextUpdateTime(shopStatus.nextUpdateTime);
      }

      const glamItemsList: any[] = [];
      const sapphireItemsList: any[] = [];

      if (items && Array.isArray(items)) {
        items.forEach((shopItem: any) => {
          const itemData = shopItem.item;
          if (!itemData) return;

          // Use pre-signed URL from S3 or fallback to local path
          let imageUrl = itemData.image || (itemData.images && itemData.images[0]);

          // Don't modify if it's already a full URL (pre-signed S3 URL)
          if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('/icons/')) {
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
            priceType: shopItem.priceType,
          };

          if (shopItem.priceType === 'donate_coins') {
            sapphireItemsList.push({ ...processedItem, currency: 'donate_coins' });
          } else {
            glamItemsList.push({ ...processedItem, currency: 'coins' });
          }
        });
      }

      setSapphireItems(sapphireItemsList.slice(0, 1));
      setGlamItems(glamItemsList.slice(0, 4));
    } catch (err) {
      console.error('Ошибка при загрузке товаров:', err);
      setError('Не удалось загрузить товары. Пожалуйста, попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminRefresh = async () => {
    try {
      setIsRefreshing(true);
      await shopService.adminRefreshShopItems();
      await fetchShopItems();
    } catch (err: any) {
      console.error('Ошибка при обновлении товаров:', err);
      alert('Ошибка при обновлении товаров: ' + err.message);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchShopItems();
    // Fetch user balance
    const loadBalance = async () => {
      try {
        const balance = await getUserBalance(false);
        if (balance) {
          setUserBalance({ coins: balance.coins || 0, donate_coins: balance.donate_coins || 0 });
        }
      } catch (err) {
        console.error('Error loading balance:', err);
      }
    };
    loadBalance();
  }, [getUserBalance]);

  const handlePurchaseItem = async (itemId: string, currency: string) => {
    try {
      if (!user) {
        alert('Необходимо авторизоваться для совершения покупки');
        return;
      }

      let selectedItem = null;
      let currencyType = currency || 'coins';

      const glamItem = glamItems.find((item) => item.id === itemId);
      const sapphireItem = sapphireItems.find((item) => item.id === itemId);

      if (glamItem) {
        selectedItem = glamItem;
        currencyType = 'coins';
      } else if (sapphireItem) {
        selectedItem = sapphireItem;
        currencyType = 'donate_coins';
      }

      if (!selectedItem) {
        alert('Товар не найден');
        return;
      }

      const itemPrice = selectedItem.price;

      if (currencyType === 'coins' && userBalance.coins < itemPrice) {
        alert('Недостаточно глэмов для покупки');
        return;
      }

      if (currencyType === 'donate_coins' && userBalance.donate_coins < itemPrice) {
        alert('Недостаточно сапфиров для покупки');
        return;
      }

      const result = await shopService.purchaseItem(selectedItem.itemId, 1, currencyType);

      if (result.success) {
        alert('Товар успешно куплен!');

        // Update local balance state
        if (currencyType === 'coins') {
          setUserBalance((prev) => ({
            ...prev,
            coins: result.newBalance || prev.coins - itemPrice,
          }));
        } else {
          setUserBalance((prev) => ({
            ...prev,
            donate_coins: result.newBalance || prev.donate_coins - itemPrice,
          }));
        }

        // Refresh balance from server
        getUserBalance(true)
          .then((balance) => {
            if (balance) {
              setUserBalance({
                coins: balance.coins || 0,
                donate_coins: balance.donate_coins || 0,
              });
            }
          })
          .catch((err) => console.warn('Ошибка обновления баланса:', err));

        fetchShopItems();
      } else {
        alert(result.message || 'Произошла ошибка при покупке товара');
      }
    } catch (err) {
      console.error('Ошибка при покупке предмета:', err);
      alert('Не удалось совершить покупку. Попробуйте позже.');
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="h-screen w-full bg-[#e6e6e6] flex flex-col items-center">
      <HeaderShop />
      <div
        className="w-full max-w-[600px] flex-1 overflow-y-auto pb-28 pt-4"
        style={{
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y',
          overscrollBehavior: 'contain',
        }}
      >
        {/* Таймер */}
        {nextUpdateTime && (
          <div className="flex items-center justify-center">
            <Timer
              updateText={t('shop.updateIn')}
              endTime={nextUpdateTime}
              onTimerEnd={() => window.location.reload()}
            />
            {user && user.role === 'admin' && (
              <button
                onClick={handleAdminRefresh}
                disabled={isRefreshing}
                className={`ml-2 p-1 rounded-full ${
                  isRefreshing ? 'bg-gray-300 cursor-not-allowed' : 'bg-gray-200 hover:bg-gray-300'
                }`}
                title={t('shop.manualUpdate')}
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

        {/* Товары за сапфиры */}
        {sapphireItems.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">
              {t('shop.exclusiveSapphires')}
            </h2>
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
                onPurchase={() => handlePurchaseItem(item.id, 'donate_coins')}
              />
            ))}
          </div>
        )}

        {/* Товары за глэмы */}
        {glamItems.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">
              {t('shop.itemsForGlams')}
            </h2>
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
                onPurchase={() => handlePurchaseItem(item.id, 'coins')}
              />
            ))}
          </div>
        )}

        {/* Сапфиры */}
        <div className="mt-16 px-[20px] pb-8">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">
            {t('shop.sapphires')}
          </h2>
          <div className="grid grid-cols-3" style={{ gap: '1.75rem 0.75rem' }}>
            {sapphirePacks.map((pack) => (
              <SapphireCard key={pack.id} {...pack} />
            ))}
          </div>
        </div>

        {error && (
          <div className="my-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
