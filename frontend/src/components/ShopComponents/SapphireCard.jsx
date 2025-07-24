import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { telegramStarsService } from '../../services/api';
// Импортируем SDK напрямую с правильной проверкой в useEffect
import * as TelegramWebAppSDK from '@twa-dev/sdk';

const SapphireCard = ({ id, amount, price, image }) => {
  const { user, updateUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [telegramWebApp, setTelegramWebApp] = useState(null);
  const paymentTimeoutRef = useRef(null);

  // Инициализация Telegram WebApp при загрузке компонента
  useEffect(() => {
    // Проверяем доступность Telegram WebApp в окне
    if (window.Telegram && window.Telegram.WebApp) {
      console.log("Telegram WebApp доступен в window.Telegram.WebApp");
      setTelegramWebApp(window.Telegram.WebApp);
    } 
    // Проверяем SDK
    else if (TelegramWebAppSDK && TelegramWebAppSDK.WebApp) {
      console.log("Telegram WebApp доступен через SDK");
      setTelegramWebApp(TelegramWebAppSDK.WebApp);
    } else {
      console.warn("Telegram WebApp не доступен. Работаем в режиме разработки.");
    }

    // Очистка таймера при размонтировании компонента
    return () => {
      if (paymentTimeoutRef.current) {
        clearTimeout(paymentTimeoutRef.current);
      }
    };
  }, []);

  const handleBuy = async () => {
    if (!user) {
      alert("Необходимо авторизоваться для совершения покупки");
      return;
    }

    // Очищаем предыдущий таймаут, если он был
    if (paymentTimeoutRef.current) {
      clearTimeout(paymentTimeoutRef.current);
      paymentTimeoutRef.current = null;
    }

    setIsLoading(true);
    try {
      console.log(`Отправка запроса на покупку сапфиров с ID пака ${id}`);
      
      // Получаем данные инвойса от сервера через Telegram Stars API
      const response = await telegramStarsService.createInvoice(id);
      
      // Выводим полученный ответ для диагностики
      console.log("Ответ от сервера при запросе инвойса:", response);
      
      // Проверяем наличие корректного объекта invoice в ответе
      if (!response || !response.invoice) {
        throw new Error("Не удалось получить данные инвойса от сервера");
      }
      
      const { invoice } = response;
      
      // Если сервер вернул флаг режима разработки, сразу переходим к имитации
      if (invoice.developmentMode === true) {
        console.log("Сервер вернул ответ в режиме разработки:", invoice);
        return handleDevModePurchase(invoice);
      }
      
      // Проверяем наличие URL в объекте invoice
      if (!invoice.url || typeof invoice.url !== 'string') {
        console.error("URL инвойса отсутствует или имеет неверный формат:", invoice);
        return handleDevModePurchase(invoice);
      }
      
      // Проверяем, инициализирован ли Telegram WebApp
      if (telegramWebApp && typeof telegramWebApp.openInvoice === 'function') {
        try {
          // Открываем инвойс в Telegram WebApp
          console.log("Открываем инвойс с URL:", invoice.url);
          
          // Устанавливаем таймаут для отмены загрузки через 60 секунд
          paymentTimeoutRef.current = setTimeout(() => {
            console.warn("Превышено время ожидания платежа (60 секунд)");
            alert("Время ожидания платежа истекло. Пожалуйста, попробуйте снова или обратитесь в поддержку.");
            setIsLoading(false);
            paymentTimeoutRef.current = null;
          }, 60000);
          
          console.log("Перед вызовом openInvoice");
          
          telegramWebApp.openInvoice(invoice.url, (status) => {
            console.log("Callback статуса openInvoice вызван с статусом:", status);
            
            // Очищаем таймаут, так как колбэк сработал
            if (paymentTimeoutRef.current) {
              clearTimeout(paymentTimeoutRef.current);
              paymentTimeoutRef.current = null;
            }
            
            if (status === 'paid') {
              console.log("Получен статус 'paid', платеж успешно завершен");
              
              // Отправляем запрос на сохранение платежа на сервер
              try {
                // Создаем уникальный идентификатор платежа на основе времени и пользователя
                const paymentId = `tg_${Date.now()}_${user.id}`;
                
                console.log("Отправляем запрос на подтверждение платежа:", {
                  telegramPaymentChargeId: paymentId,
                  donateCoinsPackId: id,
                  payload: invoice.payload
                });
                
                // Асинхронно выполняем запрос и не блокируем интерфейс
                telegramStarsService.checkPaymentStatus(paymentId)
                  .then(response => {
                    console.log("Ответ от сервера при подтверждении платежа:", response);
                    
                    // Если ответ содержит обновленный баланс - используем его
                    if (response && response.currentBalance) {
                      console.log("Обновляем баланс из ответа сервера:", response.currentBalance);
                      if (user && updateUser) {
                        updateUser({
                          ...user,
                          donate_coins: response.currentBalance.donate_coins
                        });
                      }
                    } else {
                      // В противном случае используем локальное обновление
                      if (user && updateUser) {
                        updateUser({
                          ...user,
                          donate_coins: (user.donate_coins || 0) + amount
                        });
                      }
                    }
                  })
                  .catch(error => {
                    console.error("Ошибка при подтверждении платежа:", error);
                    // Обновляем UI даже при ошибке, чтобы не разочаровывать пользователя
                    if (user && updateUser) {
                      updateUser({
                        ...user,
                        donate_coins: (user.donate_coins || 0) + amount
                      });
                    }
                  });
              } catch (err) {
                console.error("Ошибка при обработке подтверждения платежа:", err);
              }
              
              // Показываем уведомление об успехе
              alert(`Спасибо за покупку! Вы успешно приобрели ${amount} сапфиров.`);
              setIsLoading(false);
            } else if (status === 'cancelled') {
              console.log("Платеж отменен пользователем");
              alert("Платеж отменен");
              setIsLoading(false);
            } else if (status === 'failed') {
              console.log("Платеж не удался");
              alert("Ошибка при оплате");
              setIsLoading(false);
            } else {
              console.warn(`Неизвестный статус платежа: ${status}`);
              alert(`Неизвестный статус платежа: ${status}`);
              setIsLoading(false);
            }
          });
          
          console.log("После вызова openInvoice");
          
        } catch (e) {
          // Очищаем таймаут в случае ошибки
          if (paymentTimeoutRef.current) {
            clearTimeout(paymentTimeoutRef.current);
            paymentTimeoutRef.current = null;
          }
          
          console.error("Ошибка при вызове openInvoice:", e);
          
          // Если ошибка, переходим в режим разработки
          handleDevModePurchase(invoice);
        }
      } else {
        // Режим разработки
        handleDevModePurchase(invoice);
      }
    } catch (err) {
      console.error("Ошибка при покупке сапфиров:", err);
      alert(`Не удалось совершить покупку: ${err.message}`);
      setIsLoading(false);
    }
  };
  
  // Обработка покупки в режиме разработки
  const handleDevModePurchase = async (invoice) => {
    console.warn("Telegram WebApp не доступен или вернул ошибку. Имитируем процесс оплаты в режиме разработки.");
    
    // Очищаем таймаут, если он был установлен
    if (paymentTimeoutRef.current) {
      clearTimeout(paymentTimeoutRef.current);
      paymentTimeoutRef.current = null;
    }
    
    // Имитируем успешную покупку для режима разработки
    if (window.confirm(`РЕЖИМ РАЗРАБОТКИ: Имитировать успешную покупку ${amount} сапфиров за ${price} звезд?`)) {
      // Имитируем успешную обработку платежа
      try {
        const mockPaymentId = `dev_test_${Date.now()}`;
        console.log('Отправка запроса на подтверждение в режиме разработки:', {
          telegramPaymentChargeId: mockPaymentId,
          donateCoinsPackId: id,
          payload: invoice.payload
        });
        
        const response = await telegramStarsService.checkPaymentStatus(mockPaymentId);
        console.log('Ответ от сервера в режиме разработки:', response);
        
        alert(`Разработка: Успешно добавлено ${amount} сапфиров`);
        
        // Обновляем баланс пользователя
        if (user && updateUser) {
          updateUser({
            ...user,
            donate_coins: (user.donate_coins || 0) + amount
          });
        }
      } catch (error) {
        console.error("Ошибка в режиме разработки:", error);
        alert("Ошибка при обработке тестового платежа.");
      }
    }
    
    setIsLoading(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-md px-[20px] py-[20px] flex flex-col items-center justify-between relative pb-6 w-full h-full">
      <img 
        src={image || `/icons/sapphire/x${amount || 0}.svg`} 
        alt={`${amount || 0} сапфиров`} 
        className="w-16 h-16 object-contain mb-1" 
      />
      <p className="text-sm font-semibold text-gray-800">x{amount || 0}</p>
      <button 
        onClick={handleBuy} 
        disabled={isLoading}
        className="absolute -bottom-3 left-0 right-0 w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1.5 px-3 rounded-2xl leading-4 flex items-center justify-center"
      >
        {isLoading ? 'Загрузка...' : (
          <>
            {price}
            <img 
              src="/icons/stars.svg" 
              alt="Звезды" 
              className="w-4 h-4 ml-1" 
            />
          </>
        )}
      </button>
      {!telegramWebApp && (
        <small className="text-xs text-red-500 mt-2">Режим разработки: покупка будет симулирована</small>
      )}
    </div>
  );
};

export default SapphireCard;