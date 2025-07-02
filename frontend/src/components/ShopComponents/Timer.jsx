import React, { useState, useEffect } from 'react';

const Timer = ({ updateText, endTime, onTimerEnd }) => {
  const [timeLeft, setTimeLeft] = useState("");
  
  useEffect(() => {
    let interval = null;

    const calculateTimeLeft = () => {
      if (!endTime) return;
      
      const now = Date.now();
      const targetTime = typeof endTime === 'number' ? endTime : new Date(endTime).getTime();
      const diff = targetTime - now;
      
      // Если время вышло, вызываем обработчик и останавливаем таймер
      if (diff <= 0) {
        if (onTimerEnd) {
          onTimerEnd();
        }
        setTimeLeft("00:00:00");
        clearInterval(interval);
        return;
      }
      
      // Расчет оставшегося времени в часах, минутах и секундах
      // Всё время переводим в часы для отображения
      const totalHours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      // Форматирование времени
      setTimeLeft(`${totalHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    };
    
    // Первый расчет времени
    calculateTimeLeft();
    
    // Обновление каждую секунду
    interval = setInterval(calculateTimeLeft, 1000);
    
    // Очистка интервала при размонтировании компонента
    return () => clearInterval(interval);
  }, [endTime, onTimerEnd]);

  return (
    <div className="text-center text-gray-700">
      <span>{updateText}</span>
      <span className="font-semibold ml-1">{timeLeft || "00:00:00"}</span>
    </div>
  );
};

export default Timer;
