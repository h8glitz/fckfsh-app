# Миграция Loading компонента

## Преимущества новой версии

**Было (262 строки):**
- Сложная логика 3D загрузки
- Множественные зависимости
- Babylon.js интеграция
- IndexedDB кэширование
- Сложное управление состоянием

**Стало (106 строк):**
- Простая симуляция загрузки 
- Использует наши UI компоненты
- Типизированный интерфейс
- Легко настраивается
- Готов для расширения

## Как заменить

### Простая замена:
```jsx
// Было
import Loading from '../components/Loading';
<Loading onLoadingComplete={handleComplete} />

// Стало  
import { LoadingScreen } from '@/shared/ui';
<LoadingScreen onLoadingComplete={handleComplete} />
```

### С хуком:
```jsx
import { LoadingScreen, useLoadingState } from '@/shared/ui';

function App() {
  const { isLoading, completeLoading } = useLoadingState();
  
  if (isLoading) {
    return <LoadingScreen onLoadingComplete={completeLoading} />;
  }
  
  return <MainApp />;
}
```

### Кастомизация:
```jsx
<LoadingScreen
  initialProgress={25}
  showDesktopRedirect={false}
  onLoadingComplete={() => {
    console.log('Готово!');
    setAppReady(true);
  }}
/>
```

## Когда использовать

- ✅ **LoadingScreen** - для простых случаев загрузки
- ⚠️ **Старый Loading** - если нужна 3D загрузка (пока что)

## Планы на будущее

1. **Этап 1**: Заменить простые использования
2. **Этап 2**: Добавить реальную 3D загрузку в LoadingScreen  
3. **Этап 3**: Полностью удалить старый Loading.jsx

## API LoadingScreen

```tsx
interface LoadingScreenProps {
  initialProgress?: number;        // 0-100
  onLoadingComplete?: () => void;  // Колбэк завершения
  showDesktopRedirect?: boolean;   // Показывать редирект для десктопа
}
```

## Расширение функциональности

Легко добавить новые фичи:
- Кастомные сообщения
- Реальный прогресс загрузки
- Анимации
- Темы оформления