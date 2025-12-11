import React, { useState } from 'react';
import { DailyStreakModal } from '@/features/dailyRewards/ui/DailyStreakModal';

/**
 * Тестовая страница для верстки DailyStreakModal
 * После завершения работы можно удалить
 */
export const StreakTestPage: React.FC = () => {
  const [showStreakModal, setShowStreakModal] = useState(true);

  return (
    <div className="min-h-screen bg-ui-page-bg p-4">
      {/* Заголовок */}
      <div className="text-center mb-8 pt-8">
        <h1 className="text-2xl font-gill-bold text-black dark:text-white mb-2">
          Тестовая страница стриков
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Для верстки DailyStreakModal
        </p>
      </div>

      {/* Кнопка для открытия модалки */}
      <div className="flex flex-col gap-4 mb-8 px-4">
        <button
          onClick={() => setShowStreakModal(true)}
          className="w-full py-4 bg-[#4E4E4E] dark:bg-[#B4B4B4] text-white dark:text-black rounded-2xl font-gill-bold"
        >
          Открыть DailyStreakModal
        </button>
      </div>

      {/* Модалка */}
      <DailyStreakModal
        isOpen={showStreakModal}
        onClose={() => setShowStreakModal(false)}
      />
    </div>
  );
};

export default StreakTestPage;
