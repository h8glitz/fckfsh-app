import React, { useState, useEffect, Fragment } from 'react';
import { shopService, telegramStarsService } from '@/services/api';
import { useAuth } from '@/features/auth';
import { useDataCache } from '@/features/data-cache';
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
    <div className="text-center text-sm text-text-secondary mb-md">
      {updateText}: {timeLeft}
    </div>
  );
};

const ItemCard = ({ id, image, title, description, price, rarity, currency, onPurchase }: any) => {
  const getRarityClass = (rarity: string) => {
    switch (rarity ? rarity.toUpperCase() : '') {
      case 'COMMON':
        return 'bg-gradient-to-r from-[#9CA3AF] to-[#4B5563]'; // rarity.common
      case 'RARE':
        return 'bg-gradient-to-r from-[#60A5FA] to-[#2563EB]'; // rarity.rare
      case 'EPIC':
        return 'bg-gradient-to-r from-[#A78BFA] to-[#3730A3]'; // rarity.epic
      case 'MYTHIC':
        return 'bg-gradient-to-r from-[#EF4444] to-[#B91C1C]'; // rarity.mythic
      default:
        return 'bg-gradient-to-r from-[#9CA3AF] to-[#4B5563]'; // rarity.common
    }
  };

  // Радиальный градиент фона по редкости (от центра) - светлая тема
  const getRarityGradient = (rarity: string): string => {
    switch (rarity?.toUpperCase()) {
      case 'COMMON':
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
      case 'RARE':
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(50,100,255,0.34) 0%, rgba(114,150,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(58,100,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
      case 'EPIC':
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(173,50,255,0.34) 0%, rgba(177,114,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(166,58,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
      case 'MYTHIC':
      case 'LEGENDARY':
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(255,50,50,0.34) 0%, rgba(255,114,114,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(255,58,58,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
      default:
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    }
  };

  const getCurrencyIcon = () => {
    if (currency === 'donate_coins') {
      return '/icons/saphire.svg';
    }
    return '/icons/glam.svg';
  };

  return (
    <div className="flex items-stretch justify-between bg-shop-card-bg rounded-2xl w-full mx-auto my-[12px] min-h-[155px]">
      <div 
        className="w-1/3 min-w-[120px] rounded-l-2xl rounded-r-xl overflow-hidden flex items-center justify-center"
        style={{ background: getRarityGradient(rarity) }}
      >
        <img src={image} alt={title} className="w-full h-full object-contain" />
      </div>

      <div className="flex flex-col w-2/3 p-[12px]">
        <div className="mb-sm">
          <h2 className="text-lg font-extrabold text-shop-title">
            {title}
          </h2>
          {description && (
            <p className="text-sm font-light text-shop-description mt-xs flex-shrink overflow-y-auto">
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
            className="flex items-center bg-shop-button-bg text-text-inverse hover:opacity-90 px-[12px] py-xs rounded-full font-bold transition-transform duration-200 hover:scale-105"
          >
            <img
              src={getCurrencyIcon()}
              alt={currency === 'donate_coins' ? 'Сапфиры' : 'Глэмы'}
              className="w-[20px] h-[20px] mr-xs"
            />
            {price}
          </button>
        </div>
      </div>
    </div>
  );
};

const SapphireCard = ({ id, image, amount, price, onPurchase }: any) => (
  <div className="bg-bg-surface rounded-xl shadow-medium px-md py-md flex flex-col items-center justify-between relative pb-lg w-full h-full">
    <img
      src={image || `/icons/sapphire/x${amount || 0}.svg`}
      alt={`${amount || 0} сапфиров`}
      className="w-16 h-16 object-contain mb-xs"
    />
    <p className="text-sm font-semibold text-text-primary">x{amount || 0}</p>
    <button 
      onClick={onPurchase}
      className="absolute -bottom-[12px] left-0 right-0 w-full bg-brand-secondary hover:bg-brand-secondary-dark text-white font-bold py-[6px] px-[12px] rounded-2xl leading-4 flex items-center justify-center"
    >
      {price}
      <img src="/icons/stars.svg" alt="Звезды" className="w-[16px] h-[16px] ml-xs" />
    </button>
  </div>
);

const HeaderShop = () => {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-50 flex bg-neutral-600 items-center justify-center w-full pt-[60px] pb-md px-md backdrop-blur-md backdrop-saturate-150">
      <h1 className="text-3xl font-gill-bold text-text-inverse text-center">
        {t('shop.title')}
      </h1>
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
  const { getUserBalance, getShopItems, getShopStatus, getCachedData } = useDataCache();
  const [glamItems, setGlamItems] = useState<any[]>([]);
  const [sapphireItems, setSapphireItems] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [nextUpdateTime, setNextUpdateTime] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [userBalance, setUserBalance] = useState<{ coins: number; donate_coins: number }>({
    coins: 0,
    donate_coins: 0,
  });
  const { t } = useTranslation();

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    const handleBack = () => {
      window.history.back();
    };

    // Показываем кнопку "назад" и настраиваем её
    tg.BackButton.show();
    tg.BackButton.onClick(handleBack);

    // При размонтировании компонента удаляем обработчик
    return () => {
      tg.BackButton.offClick(handleBack);
    };
  }, []);

  const processShopItems = (items: any[]) => {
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

    return { glamItemsList, sapphireItemsList };
  };

  const fetchShopItems = async () => {
    try {
      setError(null);
      
      // Показываем данные из кэша мгновенно
      const cachedItems = getCachedData<any[]>('shopItems');
      const cachedStatus = getCachedData<{ nextUpdateTime?: string }>('shopStatus');

      if (cachedItems && Array.isArray(cachedItems)) {
        console.log('⚡ [ShopPage] Показываем товары из кэша:', cachedItems.length);
        const { glamItemsList, sapphireItemsList } = processShopItems(cachedItems);
        setSapphireItems(sapphireItemsList.slice(0, 1));
        setGlamItems(glamItemsList.slice(0, 4));
      }

      if (cachedStatus && cachedStatus.nextUpdateTime) {
        console.log('⚡ [ShopPage] Таймер из кэша:', cachedStatus.nextUpdateTime);
        setNextUpdateTime(cachedStatus.nextUpdateTime);
      }

      // Всегда загружаем свежие данные из API (forceRefresh = true для свежих presigned URLs)
      console.log('📥 [ShopPage] Загружаем свежие данные из API...');
      const [items, shopStatus] = await Promise.all([
        getShopItems(true), // forceRefresh = true
        getShopStatus(true)
      ]);

      if (shopStatus && shopStatus.nextUpdateTime) {
        setNextUpdateTime(shopStatus.nextUpdateTime);
      }

      const { glamItemsList, sapphireItemsList } = processShopItems(items);
      setSapphireItems(sapphireItemsList.slice(0, 1));
      setGlamItems(glamItemsList.slice(0, 4));
      
      console.log('✅ [ShopPage] Товары загружены из API');
    } catch (err) {
      console.error('Ошибка при загрузке товаров:', err);
      setError('Не удалось загрузить товары. Пожалуйста, попробуйте позже.');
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

  // Загрузка данных (stale-while-revalidate из кэша)
  useEffect(() => {
    fetchShopItems();

    // Загрузка баланса пользователя
    const loadBalance = async () => {
      try {
        // Сначала проверяем кэш
        const cachedBalance = getCachedData<{ coins?: number; donate_coins?: number }>('userBalance');
        if (cachedBalance) {
          console.log('⚡ [ShopPage] Баланс из кэша:', cachedBalance);
          setUserBalance({
            coins: cachedBalance.coins || 0,
            donate_coins: cachedBalance.donate_coins || 0,
          });
        }

        // Затем обновляем из API
        const balance = await getUserBalance(false);
        if (balance) {
          setUserBalance({ coins: balance.coins || 0, donate_coins: balance.donate_coins || 0 });
        }
      } catch (err) {
        console.error('Error loading balance:', err);
      }
    };
    loadBalance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Выполняется только при монтировании компонента

  const handlePurchaseSapphires = async (packId: string, amount: number) => {
    try {
      const tg = window.Telegram?.WebApp;
      if (!tg) {
        alert('Покупка доступна только в Telegram');
        return;
      }

      // Создаём инвойс для покупки сапфиров через Telegram Stars
      const data = await telegramStarsService.createInvoice(packId);

      if (data.invoice?.url) {
        tg.openInvoice(data.invoice.url, (status: string) => {
          if (status === 'paid') {
            alert(`Вы успешно приобрели ${amount} сапфиров!`);
            // Обновляем баланс
            getUserBalance(true).then((balance) => {
              if (balance) {
                setUserBalance({
                  coins: balance.coins || 0,
                  donate_coins: balance.donate_coins || 0,
                });
              }
            });
          } else if (status === 'cancelled') {
            console.log('Покупка отменена');
          } else if (status === 'failed') {
            alert('Ошибка при оплате');
          }
        });
      } else {
        throw new Error('Не получена ссылка на инвойс');
      }
    } catch (err: any) {
      console.error('Ошибка при покупке сапфиров:', err);
      alert(err.message || 'Не удалось совершить покупку. Попробуйте позже.');
    }
  };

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

  return (
    <div className="min-h-screen w-full bg-ui-page-bg flex flex-col items-center">
      <HeaderShop />
      <div
        className="w-full max-w-[600px] flex-1 overflow-y-auto pb-[112px] pt-md px-sm"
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
                className={`ml-sm p-xs rounded-full ${
                  isRefreshing ? 'bg-neutral-300 cursor-not-allowed' : 'bg-neutral-200 hover:bg-neutral-300'
                }`}
                title={t('shop.manualUpdate')}
              >
                <img
                  src="/icons/refresh.svg"
                  alt="Обновить"
                  className={`w-[20px] h-[20px] ${isRefreshing ? 'animate-spin' : ''}`}
                />
              </button>
            )}
          </div>
        )}

        {/* Товары за сапфиры */}
        {sapphireItems.length > 0 && (
          <div className="mt-xl px-md">
            <h2 className="text-lg font-bold text-center text-text-primary mb-md">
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
          <div className="mt-xl px-md">
            <h2 className="text-lg font-bold text-center text-text-primary mb-md">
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
        <div className="mt-[64px] px-md pb-[100px]">
          <h2 className="text-lg font-bold text-center text-text-primary mb-md">
            {t('shop.sapphires')}
          </h2>
          <div className="grid grid-cols-3 gap-y-[28px] gap-x-[12px]">
            {sapphirePacks.map((pack) => (
              <SapphireCard 
                key={pack.id} 
                {...pack} 
                onPurchase={() => handlePurchaseSapphires(pack.id, pack.amount)}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="my-md p-md bg-neutral-100 border-2 border-brand-error text-brand-error-dark rounded-md">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
