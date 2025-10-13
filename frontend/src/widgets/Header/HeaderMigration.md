# Миграция Header виджета

## Преимущества нового Header

### Было (в Main.jsx):
```jsx
{!showOverlay && !showSettings && (
  <header className="top-bar w-full fixed top-0 left-0 flex justify-between items-center p-[70px_20px] box-border z-10">
    <div className="left-section flex items-center">
      <div className="avatar-wrapper relative grid transform translate-y-5 items-center justify-center">
        <img src={displayAvatar} alt="User Avatar" className="avatar w-20 h-20 rounded-full border-2 border-[#111] shadow-lg" />
        <span className="username-pill absolute -bottom-[30px] left-1/2 transform -translate-x-1/2 bg-[#797979] text-black text-base px-2 py-0.5 rounded-xl shadow-sm">
          @{displayName}
        </span>
        <div className="level-circle w-7 h-7 bg-black rounded-full flex items-center justify-center text-white font-bold z-2 ml-auto text-xs -mt-5">
          {userLevel}
        </div>
      </div>
    </div>
    <div className="right-section flex items-center gap-2.5">
      {/* Индикатор обновления баланса */}
      {userCurrency.isLoading && <div className="absolute -top-4 right-0 text-xs text-gray-500 animate-pulse">Обновление...</div>}
      
      {/* Баланс донат-монет */}
      <div className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative" onClick={fetchUserBalance}>
        <img className="money-icon w-8 h-5" src="/icons/saphire.svg" alt="Saphire" />
        <span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.donateCoins}</span>
      </div>
      
      {/* Баланс обычных монет */}
      <div className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative" onClick={fetchUserBalance}>
        <img className="money-icon w-7 h-5" src="/icons/glam.svg" alt="Money" />
        <span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.coins}</span>
      </div>
      
      <div onClick={() => setShowSettings(true)} className="settings-icon w-12 h-12 bg-black rounded-full flex justify-center items-center translate-y-1 cursor-pointer shadow-md">
        <img src="/icons/settings.svg" alt="Settings" className="w-[70%] h-[100%]" />
      </div>
    </div>
  </header>
)}
```

### Стало:
```jsx
import { Header } from '@/widgets';

<Header 
  onSettingsClick={() => setShowSettings(true)}
  onBalanceRefresh={fetchUserBalance}
/>
```

## Ключевые улучшения

### 1. **Композиция компонентов**
- Использует `UserAvatar` из entities/user
- Использует `UserBalanceComponent` для баланса  
- Использует `Button` из shared/ui

### 2. **Типизация**
```tsx
interface HeaderProps {
  onSettingsClick?: () => void;
  onBalanceRefresh?: () => void;
  showSettings?: boolean;
  className?: string;
}
```

### 3. **Логика в правильном месте**
- Данные пользователя берутся из `userModel`
- Авторизация проверяется через `useAuth`
- UI логика изолирована в компоненте

### 4. **Переиспользование**
- Можно легко использовать в других местах
- Настраивается через пропсы
- Готов для тестирования

## Пример использования

### Базовое использование:
```jsx
import { Header } from '@/widgets';

function MyPage() {
  const [showSettings, setShowSettings] = useState(false);
  
  return (
    <div>
      <Header onSettingsClick={() => setShowSettings(true)} />
      {/* Остальной контент */}
    </div>
  );
}
```

### С кастомизацией:
```jsx
<Header 
  onSettingsClick={handleSettings}
  onBalanceRefresh={handleBalanceRefresh}
  showSettings={user?.role === 'admin'}
  className="custom-header-styles"
/>
```

### Условное отображение:
```jsx
{!showOverlay && !showSettings && (
  <Header 
    onSettingsClick={() => setShowSettings(true)}
    onBalanceRefresh={fetchUserBalance}
  />
)}
```

## Миграция из Main.jsx

1. **Заменить импорт**:
```jsx
// Удалить старый header код

// Добавить импорт
import { Header } from '@/widgets';
```

2. **Заменить JSX**:
```jsx
// Заменить весь блок <header>...</header> на:
<Header 
  onSettingsClick={() => setShowSettings(true)}
  onBalanceRefresh={fetchUserBalance}
/>
```

3. **Проверить логику**:
- `fetchUserBalance` должна остаться
- `setShowSettings` должна остаться
- Все остальное Header делает сам

## Тестирование компонента

```jsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Header } from '@/widgets';

test('вызывает onSettingsClick при клике на настройки', () => {
  const mockSettingsClick = jest.fn();
  render(<Header onSettingsClick={mockSettingsClick} />);
  
  fireEvent.click(screen.getByRole('button'));
  expect(mockSettingsClick).toHaveBeenCalled();
});