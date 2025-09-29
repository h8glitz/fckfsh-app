// ПРИМЕР МИГРАЦИИ КОМПОНЕНТА
// Этот файл показывает, как мигрировать существующий компонент на новую архитектуру

// =================== БЫЛО (старый код) ===================
/*
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';

function UserProfileOld() {
  const { user, updateUser, loading } = useAuth();
  const [balance, setBalance] = useState({ coins: 0, donate_coins: 0 });
  
  useEffect(() => {
    if (user) {
      // Запрос баланса через старый API
      authService.getProfile().then(profile => {
        setBalance({ coins: profile.coins, donate_coins: profile.donate_coins });
      });
    }
  }, [user]);

  const handleUpdateProfile = async (data) => {
    try {
      await authService.updateProfile(data);
      updateUser(data);
    } catch (error) {
      console.error('Ошибка обновления:', error);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Not authenticated</div>;

  return (
    <div className="user-profile">
      <img src={user.photoUrl || '/icons/avatar.svg'} alt="Avatar" />
      <span>{user.username}</span>
      <div>Coins: {balance.coins}</div>
      <div>Donate coins: {balance.donate_coins}</div>
      <button onClick={() => handleUpdateProfile({firstName: 'New Name'})}>
        Update Profile
      </button>
    </div>
  );
}
*/

// =================== СТАЛО (новый код с FSD) ===================

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';
import { userApi } from '@/shared/api';
import { UserAvatar, UserBalanceComponent } from '@/entities/user';

function UserProfileNew() {
  // Используем новый хук авторизации
  const { user, updateUser, loading, isAuthenticated } = useAuth();
  const [balance, setBalance] = useState({ coins: 0, donate_coins: 0, isLoading: false });

  useEffect(() => {
    if (user) {
      // Используем типизированный API
      loadBalance();
    }
  }, [user]);

  const loadBalance = async () => {
    try {
      setBalance(prev => ({ ...prev, isLoading: true }));
      const profile = await userApi.getProfile();
      setBalance({ 
        coins: profile.coins, 
        donate_coins: profile.donate_coins, 
        isLoading: false 
      });
    } catch (error) {
      console.error('Ошибка загрузки баланса:', error);
      setBalance(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleUpdateProfile = async (data) => {
    try {
      const updatedUser = await userApi.updateProfile(data);
      updateUser(updatedUser);
    } catch (error) {
      console.error('Ошибка обновления:', error);
    }
  };

  // Используем типизированные проверки
  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated || !user) return <div>Not authenticated</div>;

  return (
    <div className="user-profile">
      {/* Используем компонент из entities/user */}
      <UserAvatar user={user} size="large" showLevel />
      
      <span>{user.username}</span>
      
      {/* Используем компонент баланса */}
      <UserBalanceComponent 
        balance={balance}
        onRefresh={loadBalance}
      />
      
      <button onClick={() => handleUpdateProfile({firstName: 'New Name'})}>
        Update Profile
      </button>
    </div>
  );
}

export default UserProfileNew;

// =================== ПРЕИМУЩЕСТВА НОВОЙ ВЕРСИИ ===================

/*
1. ТИПИЗАЦИЯ:
   - Полная типизация всех пропсов и состояния
   - Автокомплит в IDE
   - Catch ошибок на этапе компиляции

2. ПЕРЕИСПОЛЬЗОВАНИЕ:
   - UserAvatar можно использовать в других местах
   - UserBalanceComponent универсален
   - API методы изолированы

3. ТЕСТИРУЕМОСТЬ:
   - Компоненты можно тестировать отдельно
   - API можно мокать
   - Состояние предсказуемо

4. ПРОИЗВОДИТЕЛЬНОСТЬ:
   - Меньше ненужных рендеров
   - Лучшая мемоизация
   - Оптимизированные подписки

5. МАСШТАБИРУЕМОСТЬ:
   - Легко добавлять новые поля
   - Простое расширение функциональности
   - Четкие границы ответственности
*/