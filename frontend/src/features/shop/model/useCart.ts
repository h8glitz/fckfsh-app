import { useState, useCallback } from 'react';
import { ShopItem } from '@/entities/shop';
import { useAuth } from '@/features/auth';

interface CartItem extends ShopItem {
  quantity: number;
}

interface UseCartResult {
  items: CartItem[];
  totalPrice: number;
  totalItems: number;
  addToCart: (item: ShopItem, quantity?: number) => void;
  removeFromCart: (itemId: number) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  clearCart: () => void;
  checkout: () => Promise<void>;
}

export const useCart = (): UseCartResult => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Расчет общей стоимости
  const totalPrice = cartItems.reduce((sum, item) => {
    const itemPrice = item.discount 
      ? item.price * (1 - item.discount / 100)
      : item.price;
    return sum + (itemPrice * item.quantity);
  }, 0);

  // Общее количество товаров
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Добавить товар в корзину
  const addToCart = useCallback((item: ShopItem, quantity: number = 1) => {
    setCartItems(prev => {
      const existingItem = prev.find(cartItem => cartItem.id === item.id);
      
      if (existingItem) {
        // Увеличиваем количество существующего товара
        return prev.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + quantity }
            : cartItem
        );
      } else {
        // Добавляем новый товар
        return [...prev, { ...item, quantity }];
      }
    });
  }, []);

  // Удалить товар из корзины
  const removeFromCart = useCallback((itemId: number) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId));
  }, []);

  // Обновить количество товара
  const updateQuantity = useCallback((itemId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCartItems(prev =>
        prev.map(item =>
          item.id === itemId ? { ...item, quantity } : item
        )
      );
    }
  }, [removeFromCart]);

  // Очистить корзину
  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  // Оформить заказ
  const checkout = useCallback(async () => {
    if (!user || cartItems.length === 0) return;

    try {
      // TODO: Реализовать API вызов для покупки
      // await shopApi.purchaseItems(cartItems.map(item => ({
      //   itemId: item.id,
      //   quantity: item.quantity,
      // })));

      console.log('Покупка:', cartItems);
      
      // Очищаем корзину после успешной покупки
      clearCart();
      
      // Показываем уведомление
      if (window.Telegram?.WebApp?.showAlert) {
        window.Telegram.WebApp.showAlert('Покупка успешно совершена!');
      }
    } catch (error) {
      console.error('Ошибка при покупке:', error);
      if (window.Telegram?.WebApp?.showAlert) {
        window.Telegram.WebApp.showAlert('Ошибка при покупке. Попробуйте позже.');
      }
    }
  }, [user, cartItems, clearCart]);

  return {
    items: cartItems,
    totalPrice,
    totalItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    checkout,
  };
};