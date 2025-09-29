# Миграция AuthContext на FSD архитектуру

## Что было (старый AuthContext)
```jsx
// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Вся логика в компоненте провайдера
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // ... остальная логика
};

export const useAuth = () => useContext(AuthContext);
```

## Что стало (новая FSD структура)

### 1. Модель состояния (features/auth/model/authStore.ts)
- Вся бизнес-логика авторизации
- Управление состоянием без привязки к React
- Подписки на изменения

### 2. React хук (features/auth/model/useAuth.ts) 
- Тонкая обертка над store
- Подключение к React lifecycle
- Типизированный интерфейс

### 3. Миграционный план

#### Этап 1: Постепенная замена
```jsx
// Старый код
import { useAuth } from '../context/AuthContext';

// Новый код  
import { useAuth } from '@/features/auth';
```

#### Этап 2: Обновление провайдеров
```jsx
// Старый AuthProvider можно заменить на:
import { authStore } from '@/features/auth';

// Или создать совместимый провайдер для переходного периода
```

#### Этап 3: Полное удаление старого кода
- Удалить frontend/src/context/AuthContext.jsx
- Обновить все импорты
- Удалить совместимые провайдеры

## Преимущества новой архитектуры

1. **Разделение ответственности**: бизнес-логика отделена от UI
2. **Тестируемость**: store можно тестировать независимо
3. **Типизация**: полная типизация всех методов и состояния
4. **Производительность**: минимальные re-renders
5. **Масштабируемость**: легко добавлять новые методы

## Инструкция по миграции компонентов

### До:
```jsx
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, loginByTelegramId, loading } = useAuth();
  // ...
}
```

### После:
```jsx
import { useAuth } from '@/features/auth';

function MyComponent() {
  const { user, loginByTelegramId, loading } = useAuth();
  // API остается тем же!
}
```

### Дополнительные возможности:
```jsx
import { authStore } from '@/features/auth';

// Прямой доступ к store (вне React)
const currentUser = authStore.getState().user;

// Подписка на изменения (для интеграций)
const unsubscribe = authStore.subscribe((state) => {
  console.log('Auth state changed:', state);
});