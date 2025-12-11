# Telegram-Style TabBar Implementation

## 📋 Обзор

Реализован нижний navigation TabBar в стиле Telegram с полным функционалом:

- ✅ **Liquid Glass эффект** - backdrop-filter blur на всю панель
- ✅ **Draggable активный индикатор** - перетаскиваемый кружок
- ✅ **Spring анимации** - плавная физика движения (damping: 14, stiffness: 180)
- ✅ **Магнитное притяжение** к центрам вкладок
- ✅ **Активная/неактивная** визуализация вкладок

## 🎨 Визуальные характеристики

### Панель (Footer)
```css
backgroundColor: rgba(255, 255, 255, 0.25)
backdropFilter: blur(25px)
borderRadius: 40px
height: 80px
boxShadow: 0 8px 32px rgba(0, 0, 0, 0.1)
```

### Активный индикатор (кружок)
```css
backgroundColor: rgba(205, 205, 205, 0.5)
backdropFilter: blur(10px)
borderRadius: 30px
height: 60px
boxShadow: inset 0 1px 2px rgba(255, 255, 255, 0.3)
```

### Вкладки
- **Активная**: `opacity: 1`, черная иконка/текст (`#000000`)
- **Неактивная**: `opacity: 0.6`, серая иконка/текст (`#535353`)

## 🏗 Архитектура

### Новые компоненты

#### 1. `ActiveIndicator.tsx`
```
frontend/src/shared/ui/ActiveIndicator/
├── ActiveIndicator.tsx
└── index.ts
```

**Ответственность**:
- Draggable кружок с spring physics
- Магнитное притяжение к вкладкам
- Ограничение движения границами панели
- Уведомление о смене активной вкладки

**Props**:
```typescript
interface ActiveIndicatorProps {
  activeIndex: number;
  itemPositions: { x: number; width: number }[];
  onIndexChange?: (index: number) => void;
}
```

**Spring конфигурация**:
```typescript
{
  damping: 14,      // Затухание
  stiffness: 180,   // Жесткость
  mass: 0.5,        // Масса
}
```

#### 2. Обновленный `NavItem.tsx`
**Изменения**:
- Добавлен `forwardRef` для измерения позиций
- Условные стили для активной/неактивной вкладки
- z-index: 10 для размещения над индикатором

#### 3. Обновленный `Footer.tsx`
**Изменения**:
- Добавлен `useRef` для хранения refs вкладок
- `useEffect` для измерения позиций вкладок
- Интеграция `ActiveIndicator`
- Liquid glass стили на панель

## 🎭 Поведение

### Drag & Drop
1. **Захват**: Пользователь начинает перетаскивать кружок
2. **Движение**: Кружок следует за курсором с ограничением границами
3. **Отпускание**: 
   - Находится ближайшая вкладка
   - Spring анимация к центру вкладки
   - Переключение на новую вкладку (если изменилась)

### Магнитное притяжение
```typescript
const findNearestIndex = (currentX: number): number => {
  let nearestIndex = activeIndex;
  let minDistance = Infinity;

  itemPositions.forEach((pos, index) => {
    const distance = Math.abs(currentX - pos.x);
    if (distance < minDistance) {
      minDistance = distance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
};
```

### Измерение позиций
```typescript
useEffect(() => {
  const measurePositions = () => {
    const positions = itemRefs.current
      .filter((ref): ref is HTMLAnchorElement => ref !== null)
      .map((ref) => {
        const rect = ref.getBoundingClientRect();
        const parentRect = ref.parentElement?.getBoundingClientRect();
        return {
          x: rect.left - (parentRect?.left ?? 0) + rect.width / 2,
          width: rect.width + 16, // Padding для кружка
        };
      });
    setItemPositions(positions);
  };

  measurePositions();
  window.addEventListener('resize', measurePositions);
  return () => window.removeEventListener('resize', measurePositions);
}, [footerItems.length]);
```

## 📦 Используемые библиотеки

### Framer Motion (^12.11.3)
**Что используем**:
- `motion.div` - для draggable элемента
- `useMotionValue` - для позиции X и ширины
- `useSpring` - для spring анимаций
- `PanInfo` - для обработки drag событий

**Преимущества**:
- ✅ Встроенная spring физика
- ✅ Оптимизированные анимации (GPU acceleration)
- ✅ Простой API для drag & drop
- ✅ TypeScript поддержка

## 🎯 Соответствие требованиям

### ✅ Как в Telegram

| Требование | Статус | Реализация |
|-----------|--------|------------|
| Кружок магнитится к вкладкам | ✅ | `findNearestIndex()` |
| Spring сопротивление при drag | ✅ | `dragElastic={0.1}` |
| Кружок не выходит за границы | ✅ | `Math.max(minX, Math.min(maxX, clampedX))` |
| Переключение после отпускания | ✅ | `onDragEnd` |
| Liquid glass на панель | ✅ | `backdrop-filter: blur(25px)` |
| Матовое стекло на кружок | ✅ | `backdrop-filter: blur(10px)` |
| Овальный прямоугольник | ✅ | `borderRadius: 30px` |
| Spring анимация (14/180) | ✅ | `damping: 14, stiffness: 180` |
| Активная вкладка темная | ✅ | `opacity: 1, color: #000` |
| Неактивные opacity 0.6 | ✅ | `opacity: 0.6` |

## 🔧 Настройка

### Изменение spring параметров
```typescript
// ActiveIndicator.tsx
const springConfig = {
  damping: 14,      // ↑ Больше = быстрее затухание
  stiffness: 180,   // ↑ Больше = жестче/быстрее
  mass: 0.5,        // ↑ Больше = инерционнее
};
```

### Изменение liquid glass эффекта
```typescript
// Footer.tsx - Панель
backgroundColor: 'rgba(255, 255, 255, 0.25)', // Прозрачность панели
backdropFilter: 'blur(25px)',                 // Размытие панели

// ActiveIndicator.tsx - Кружок
backgroundColor: 'rgba(205, 205, 205, 0.5)',  // Прозрачность кружка
backdropFilter: 'blur(10px)',                 // Размытие кружка
```

### Изменение размеров
```typescript
// Footer.tsx
height: 80px          // Высота панели
borderRadius: 40px    // Скругление панели

// ActiveIndicator.tsx
height: 60px          // Высота кружка
borderRadius: 30px    // Скругление кружка

// NavItem.tsx
width: 32px (w-8)     // Размер иконки
height: 32px (h-8)
fontSize: 10px        // Размер текста
```

## 🐛 Известные ограничения

1. **Браузерная поддержка backdrop-filter**:
   - Safari: ✅ Отлично
   - Chrome: ✅ Отлично
   - Firefox: ⚠️ Требует `layout.css.backdrop-filter.enabled = true`

2. **Performance**:
   - Blur эффекты могут быть тяжелыми на старых устройствах
   - Рекомендуется тестировать на реальных мобильных устройствах

3. **Измерение позиций**:
   - При изменении размера окна пересчитываются позиции
   - При динамическом добавлении/удалении вкладок нужна перемерка

## 📱 Responsive дизайн

### Текущее поведение
- Панель растягивается на всю ширину с `mx-3` (12px отступы)
- Вкладки распределяются равномерно (`justify-evenly`)
- Кружок адаптируется под ширину вкладки

### Рекомендации для разных экранов
```css
/* Маленькие экраны (<375px) */
- Уменьшить размер иконок до 28px
- Уменьшить высоту панели до 70px

/* Средние экраны (375-768px) */
- Текущие размеры оптимальны

/* Большие экраны (>768px) */
- Рассмотреть фиксированную ширину панели с center выравниванием
```

## 🔄 Future enhancements

### Возможные улучшения
1. **Haptic feedback** на iOS
2. **Sound effects** при переключении (опционально)
3. **Badges/notifications** на вкладках
4. **Long press actions** для дополнительных опций
5. **Customizable animations** через props
6. **Accessibility improvements** (ARIA labels, keyboard navigation)

## 📚 Ссылки

### Код Telegram
- Source: `@footertelegram.txt`
- Используются паттерны из: `TabBarControllerNode`, `TabBarComponent`

### Design inspiration
- iOS Tab Bar patterns
- Telegram iOS app
- Material Design Bottom Navigation (адаптировано)

## ✅ Checklist реализации

- [x] Создан `ActiveIndicator` компонент
- [x] Обновлен `NavItem` с forwardRef
- [x] Обновлен `Footer` с liquid glass
- [x] Интегрирован drag & drop
- [x] Настроены spring анимации
- [x] Реализовано магнитное притяжение
- [x] Добавлена визуализация активной/неактивной вкладки
- [x] Исправлены linter ошибки
- [x] Документация создана

## 🎉 Результат

TabBar полностью повторяет поведение и визуал Telegram с:
- Плавными spring анимациями
- Красивым liquid glass эффектом
- Интуитивным drag & drop
- Магнитным притяжением к вкладкам

**Status**: ✅ COMPLETE
**Date**: 2025-10-26










