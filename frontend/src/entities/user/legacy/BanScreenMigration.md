# Миграция BanScreen компонента

## Как заменить старый компонент

### Было (frontend/src/components/BanScreen.jsx):
```jsx
import BanScreen from '../components/BanScreen';

// В Main.jsx или другом месте
{user?.isBanned ? (
  <BanScreen />
) : (
  // остальной контент
)}
```

### Стало:
```jsx
import { BanScreen, useBanStatus } from '@/entities/user';

// Вариант 1: Прямая замена
{user?.isBanned ? (
  <BanScreen />
) : (
  // остальной контент
)}

// Вариант 2: С хуком для дополнительной логики
function MyComponent() {
  const { isBanned, banInfo } = useBanStatus();
  
  if (isBanned) {
    return <BanScreen />;
  }
  
  return <div>Обычный контент</div>;
}
```

## Преимущества новой версии

1. **Лучшая типизация** - полная поддержка TypeScript
2. **Переиспользование логики** - хук `useBanStatus` можно использовать везде
3. **Чистая архитектура** - логика в model, UI отдельно
4. **Расширяемость** - легко добавить новые поля или логику

## Когда заменить

- ✅ Сейчас можно заменить в Main.jsx
- ✅ Все функции совместимы 1:1
- ✅ Импорты просто поменять

## Пример обновления Main.jsx

```jsx
// Заменить импорт
- import BanScreen from './components/BanScreen';
+ import { BanScreen } from '@/entities/user';

// Использование остается прежним
{user?.isBanned ? <BanScreen /> : <Main />}