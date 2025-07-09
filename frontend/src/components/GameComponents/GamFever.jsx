import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { GEMS, INITIAL_GEM_TYPES } from './gemConfig.js';
import { finishMiniGame } from '../../services/api';
import GameResultModal from './GameResultModal';

const GemFever = () => {
  const [score, setScore] = useState(0);
  const navigate = useNavigate();
  const [currentGem, setCurrentGem] = useState(null);
  const [nextGems, setNextGems] = useState([]);
  const [gems, setGems] = useState([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isGameWon, setIsGameWon] = useState(false);
  const [discoveredGemTypes, setDiscoveredGemTypes] = useState([INITIAL_GEM_TYPES[0]]);
  const [rewardClaimed, setRewardClaimed] = useState(false);
  const [rewardAmount, setRewardAmount] = useState(0);
  const [isExited, setIsExited] = useState(false);
  const boardRef = useRef(null);
  
  const BOARD_WIDTH = 100; // Ширина поля в процентах
  const BOARD_HEIGHT = 100; // Высота поля в процентах
  const GEM_SIZE = 100; // Размер кристалла в процентах от ширины поля
  
  // Настройка обработчика для кнопки "назад" Telegram WebApp
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg && tg.BackButton) {
      // Сохраняем оригинальный обработчик
      const originalBackHandler = tg.BackButton.onClick;
      
      // Устанавливаем свой обработчик
      tg.BackButton.onClick(() => {
        if (!isGameOver && !isGameWon && !isExited) {
          setIsExited(true);
          
          // Рассчитываем награду при выходе (меньше, чем при завершении игры)
          const exitReward = Math.max(10, Math.floor(score / 10));
          
          // Начисление глэмов при выходе из игры
          const handleExitReward = async () => {
            try {
              // ID для GemFever = 3, как указано в Games.jsx
              const gameId = 3;
              // Расчет процента выполнения для API (до 100%)
              const normalizedScore = Math.min(100, score);
              
              console.log(`Выход из игры GemFever: gameId=${gameId}, score=${normalizedScore}`);
              
              const response = await finishMiniGame(gameId, normalizedScore);
              console.log('Награда при выходе получена:', response.data);
              
              // Устанавливаем значение глэмов после получения ответа от сервера
              if (response.data && typeof response.data.earnedCoins === 'number') {
                setRewardAmount(response.data.earnedCoins);
              } else {
                setRewardAmount(exitReward);
              }
              
              setRewardClaimed(true);
            } catch (error) {
              console.error('Ошибка при получении награды при выходе:', error);
              // Даже если произошла ошибка, все равно показываем расчетное количество глэмов
              setRewardAmount(exitReward);
              setRewardClaimed(true);
            }
          };
          
          handleExitReward();
        } else {
          navigate(-1);
        }
      });
      
      // Восстанавливаем оригинальный обработчик при размонтировании компонента
      return () => {
        if (tg && tg.BackButton) {
          tg.BackButton.onClick(originalBackHandler || (() => window.history.back()));
        }
      };
    }
  }, [isGameOver, isGameWon, isExited, navigate, score]);

  const generateRandomGemType = useCallback(() => {
    return INITIAL_GEM_TYPES[Math.floor(Math.random() * INITIAL_GEM_TYPES.length)];
  }, []);

  const generateNextGems = useCallback(() => {
    const newNextGems = [];
    for (let i = 0; i < 10; i++) {
      newNextGems.push(generateRandomGemType());
    }
    setNextGems(newNextGems);
  }, [generateRandomGemType]);
  
  const addNewCurrentGem = useCallback(() => {
    let nextGemType;
    if (nextGems.length > 0) {
        nextGemType = nextGems[0];
        const newNext = [...nextGems.slice(1)];
        if (newNext.length < 5) {
            for(let i = 0; i < 5; i++) {
                newNext.push(generateRandomGemType());
            }
        }
        setNextGems(newNext);
    } else {
        nextGemType = generateRandomGemType();
        generateNextGems();
    }

    setCurrentGem({
      id: `current-${Date.now()}`,
      type: nextGemType,
      x: 50,
      y: 5,
    });
  }, [nextGems, generateRandomGemType, generateNextGems]);

  // Функция для проверки и выполнения слияния
  const checkAndMergeGems = useCallback((gemsToCheck) => {
    if (isGameOver || isGameWon) return gemsToCheck;
    
    let gemsOnBoard = [...gemsToCheck];
    let wasMerge = false;
    const collidedIds = new Set();

    // Check for merges
    for (let i = 0; i < gemsOnBoard.length; i++) {
      for (let j = i + 1; j < gemsOnBoard.length; j++) {
        const gemA = gemsOnBoard[i];
        const gemB = gemsOnBoard[j];

        // Skip if already merged or different types
        if (collidedIds.has(gemA.id) || collidedIds.has(gemB.id) || gemA.type !== gemB.type) {
          continue;
        }

        const gemAConfig = GEMS[gemA.type];
        const gemBConfig = GEMS[gemB.type];
        if (!gemAConfig || !gemBConfig) continue;
        
        // Пропускаем слияние, если это камни последнего уровня (у которых нет nextType)
        if (!gemAConfig.nextType) {
          continue;
        }

        // Calculate distance between gems
        const dx = gemB.x - gemA.x;
        const dy = gemB.y - gemA.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Более строгое условие для слияния - камни должны почти соприкасаться
        const min_dist = Math.min(gemAConfig.size, gemBConfig.size) * 0.6;

        // If gems are close enough, merge them
        if (dist < min_dist) {
          console.log(`Merging gems of type ${gemA.type}`, gemA, gemB);
          wasMerge = true;
          collidedIds.add(gemA.id);
          collidedIds.add(gemB.id);

          // Add score
          setScore(prev => prev + gemAConfig.score);

          // Create next level gem if available
          const nextTypeKey = gemAConfig.nextType;
          if (nextTypeKey) {
            const newGem = {
              id: Date.now() + Math.random(),
              type: nextTypeKey,
              x: (gemA.x + gemB.x) / 2,
              y: (gemA.y + gemB.y) / 2,
            };
            gemsOnBoard.push(newGem);
            
            // Добавляем новый тип кристалла в список открытых
            setDiscoveredGemTypes(prev => {
              if (!prev.includes(nextTypeKey)) {
                return [...prev, nextTypeKey];
              }
              return prev;
            });
            
            // Проверка на победу - если создан камень последнего уровня
            const nextGemConfig = GEMS[nextTypeKey];
            if (nextGemConfig && !nextGemConfig.nextType) {
              // Это последний уровень камня
              setIsGameWon(true);
            }
          }
        }
      }
    }

    // Update gems if there was a merge
    if (wasMerge) {
      const filteredGems = gemsOnBoard.filter(g => !collidedIds.has(g.id));
      // Рекурсивно проверяем слияния, которые могли возникнуть после первого слияния
      return checkAndMergeGems(filteredGems);
    }
    
    return gemsOnBoard;
  }, [isGameOver, isGameWon, setScore]);

  // Инициализация игры
  useEffect(() => {
    generateNextGems();
    addNewCurrentGem();
  }, []);
  
  // Обработка движения пальца/мыши
  const handleTouchMove = (e) => {
    if (!boardRef.current || !currentGem || isGameOver) return;
    
    const boardRect = boardRef.current.getBoundingClientRect();
    
    // Получаем позицию касания/мыши
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    
    const gemConfig = GEMS[currentGem.type];
    const halfSize = gemConfig.size / 2;

    // Вычисляем позицию по X в процентах от ширины поля
    const x = Math.min(
      Math.max(halfSize, ((clientX - boardRect.left) / boardRect.width) * 100),
      BOARD_WIDTH - halfSize
    );
    
    // Обновляем позицию текущего кристалла
    setCurrentGem(prev => ({...prev, x}));
  };
  
  // Обработка отпускания пальца/мыши - кристалл падает
  const handleTouchEnd = () => {
    if (!currentGem || isGameOver) return;
    
    const newGem = {
      ...currentGem,
      id: Date.now(), // Give it a final ID
    };

    setGems(currentGems => {
      const updatedGems = [...currentGems, newGem];
      return checkAndMergeGems(updatedGems);
    });
    setCurrentGem(null); // Hide current gem
    
    // Use a timeout to allow the new gem to be placed before spawning the next one
    setTimeout(() => {
        addNewCurrentGem();
    }, 300); // Уменьшили задержку с 500мс до 300мс
  };

  // Physics Simulation
  useEffect(() => {
    const physicsInterval = setInterval(() => {
      if (isGameOver) return;

      setGems(prevGems => {
        let newGems = JSON.parse(JSON.stringify(prevGems));
        let moved = false;

        // Gravity - более медленное падение для видимости
        newGems.forEach(gem => {
          const gemConfig = GEMS[gem.type];
          if (!gemConfig) return;
          const newY = gem.y + 0.52; // Увеличиваем скорость падения на 30% (с 0.4 до 0.52)
          const bottomBoundary = 100 - gemConfig.size / 2;
          if (newY < bottomBoundary) {
            gem.y = newY;
            moved = true;
          } else {
            gem.y = bottomBoundary;
          }
        });

        // Collision resolution
        for (let k = 0; k < 3; k++) { // Итерации для стабильности
          for (let i = 0; i < newGems.length; i++) {
            for (let j = i + 1; j < newGems.length; j++) {
              const gemA = newGems[i];
              const gemB = newGems[j];
              
              const gemAConfig = GEMS[gemA.type];
              const gemBConfig = GEMS[gemB.type];
              if (!gemAConfig || !gemBConfig) continue;

              const dx = gemB.x - gemA.x;
              const dy = gemB.y - gemA.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
              
              // Если камни одного типа и близко друг к другу, применяем небольшое притяжение
              if (gemA.type === gemB.type) {
                // Небольшое притяжение для камней одного типа
                if (distance < (gemAConfig.size + gemBConfig.size)) {
                  const attraction = 0.01; // Уменьшаем притяжение с 0.05 до 0.01
                  const moveX = dx * attraction;
                  const moveY = dy * attraction;
                  
                  gemA.x += moveX;
                  gemA.y += moveY;
                  gemB.x -= moveX;
                  gemB.y -= moveY;
                  moved = true;
                }
                continue;
              }
              
              const minDistance = (gemAConfig.size + gemBConfig.size) / 2;

              if (distance < minDistance) {
                moved = true;
                const overlap = (minDistance - distance) / 2;
                const angle = Math.atan2(dy, dx);
                
                const moveX = overlap * Math.cos(angle);
                const moveY = overlap * Math.sin(angle);

                const halfSizeA = gemAConfig.size / 2;
                const halfSizeB = gemBConfig.size / 2;
                
                gemA.x = Math.max(halfSizeA, Math.min(gemA.x - moveX, BOARD_WIDTH - halfSizeA));
                gemA.y -= moveY;
                
                gemB.x = Math.max(halfSizeB, Math.min(gemB.x + moveX, BOARD_WIDTH - halfSizeB));
                gemB.y += moveY;

                // Check boundary for Y after push
                if (gemA.y > 100 - halfSizeA) gemA.y = 100 - halfSizeA;
                if (gemB.y > 100 - halfSizeB) gemB.y = 100 - halfSizeB;
              }
            }
          }
        }
        
        // Если были движения, проверяем слияния после физического обновления
        if (moved) {
          return checkAndMergeGems(newGems);
        }
        
        return prevGems;
      });
    }, 1000 / 60); // 60 FPS

    return () => clearInterval(physicsInterval);
  }, [isGameOver, checkAndMergeGems]);

  // Game Over Check
  useEffect(() => {
    const checkGameOver = () => {
      for (const gem of gems) {
        const gemConfig = GEMS[gem.type];
        if (!gemConfig) continue;
        // If top of gem is above the designated "danger zone" line (e.g., y=15)
        if ((gem.y - gemConfig.size / 2) < 15) {
          setIsGameOver(true);
          return;
        }
      }
    };

    const gameOverTimeout = setTimeout(checkGameOver, 1500); // Check after merges settle
    return () => clearTimeout(gameOverTimeout);
  }, [gems]);
  
  // Обработка получения награды при победе или поражении
  useEffect(() => {
    const handleGameEnd = async () => {
      if ((isGameOver || isGameWon) && !rewardClaimed) {
        try {
          // ID для GemFever = 3, как указано в Games.jsx
          const gameId = 3;
          // Расчет процента выполнения для API
          // При поражении - фиксированные 40 глэмов (примерно 53.3% от максимума 75)
          // При победе - максимальные 100 глэмов (больше максимума из Games.jsx)
          const normalizedScore = isGameWon ? 100 : 53.3;
          
          console.log(`Завершаем игру GemFever: gameId=${gameId}, score=${normalizedScore}, isWon=${isGameWon}`);
          
          const response = await finishMiniGame(gameId, normalizedScore);
          console.log('Награда получена:', response.data);
          
          // Устанавливаем значение глэмов после получения ответа от сервера
          // Используем earnedCoins из ответа сервера, если доступно, иначе используем наш расчет
          if (response.data && typeof response.data.earnedCoins === 'number') {
            setRewardAmount(response.data.earnedCoins);
          } else {
            setRewardAmount(isGameWon ? 100 : 40);
          }
          
          setRewardClaimed(true);
        } catch (error) {
          console.error('Ошибка при получении награды:', error);
          // Даже если произошла ошибка, все равно показываем фиксированное количество глэмов
          setRewardAmount(isGameWon ? 100 : 40);
          setRewardClaimed(true);
        }
      }
    };
    
    handleGameEnd();
  }, [isGameOver, isGameWon, rewardClaimed]);

  // Сброс открытых кристаллов при перезапуске игры
  const resetGame = () => {
    setGems([]);
    setScore(0);
    setIsGameOver(false);
    setIsGameWon(false);
    setDiscoveredGemTypes([INITIAL_GEM_TYPES[0]]);
    setRewardClaimed(false);
    setRewardAmount(0);
    setIsExited(false);
    addNewCurrentGem();
  };

  // Обработчик выхода из игры
  const handleExit = () => {
    if (!isGameOver && !isGameWon && !isExited) {
      setIsExited(true);
      
      // Рассчитываем награду при выходе (меньше, чем при завершении игры)
      const exitReward = Math.max(10, Math.floor(score / 10));
      
      // Начисление глэмов при выходе из игры
      const handleExitReward = async () => {
        try {
          // ID для GemFever = 3, как указано в Games.jsx
          const gameId = 3;
          // Расчет процента выполнения для API (до 100%)
          const normalizedScore = Math.min(100, score);
          
          console.log(`Выход из игры GemFever: gameId=${gameId}, score=${normalizedScore}`);
          
          const response = await finishMiniGame(gameId, normalizedScore);
          console.log('Награда при выходе получена:', response.data);
          
          // Устанавливаем значение глэмов после получения ответа от сервера
          if (response.data && typeof response.data.earnedCoins === 'number') {
            setRewardAmount(response.data.earnedCoins);
          } else {
            setRewardAmount(exitReward);
          }
          
          setRewardClaimed(true);
        } catch (error) {
          console.error('Ошибка при получении награды при выходе:', error);
          // Даже если произошла ошибка, все равно показываем расчетное количество глэмов
          setRewardAmount(exitReward);
          setRewardClaimed(true);
        }
      };
      
      handleExitReward();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="flex flex-col items-center justify-start min-h-screen bg-[#e8e8e8] text-white select-none relative">
      {/* Модальные окна с результатами - размещаем на верхнем уровне с высоким z-index */}
      {(isGameOver || isGameWon || isExited) && (
        <div className="fixed inset-0 z-[9999]">
          {isGameOver && !isExited && (
            <GameResultModal 
              isOpen={true}
              score={score}
              glamReward={rewardAmount}
              title="Игра окончена"
            />
          )}
          
          {isGameWon && !isExited && (
            <GameResultModal 
              isOpen={true}
              score={score}
              glamReward={rewardAmount}
              title="Победа!"
            />
          )}
          
          {isExited && (
            <GameResultModal 
              isOpen={true}
              score={score}
              glamReward={rewardAmount}
              title="Вы вышли из игры"
            />
          )}
        </div>
      )}
      
      <div className="w-full max-w-md h-screen bg-[#e8e8e8] flex flex-col relative">
        {/* Game header */}
        <div className="w-full px-4 py-4 flex items-center justify-between z-10 pt-[120px]">
          {/* Back button */}
          <button 
            onClick={handleExit}
            className="w-10 h-10 flex items-center justify-center"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 12H4M4 12L10 18M4 12L10 6" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          
          {/* Score */}
          <div className="bg-[#333333] px-8 py-1 rounded-full text-white font-bold">
            {score}
          </div>
          
          {/* Next gem preview */}
          <div className="w-8 h-8 flex items-center justify-center">
            {nextGems.length > 0 && (
              <img 
                src={GEMS[nextGems[0]].src} 
                alt="Next gem" 
                className="w-8 h-8 object-contain"
              />
            )}
          </div>
        </div>
        
        {/* Game area */}
        <div className="flex-1 flex flex-col items-center justify-start px-4 pb-4 pt-8">
          {/* Game board - аквариум для кристаллов */}
          <div className="w-full relative mx-auto">
            {/* Игровое поле */}
            <div className="border-[2px] border-[#c0c0c0] bg-white shadow-md">
              <div 
                className="w-full h-[30rem] relative overflow-hidden"
                ref={boardRef}
                onTouchMove={handleTouchMove}
                onMouseMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onMouseUp={handleTouchEnd}
              >
                {/* Верхняя серая полоса */}
                <div className="h-2 bg-[#c0c0c0] w-full absolute top-0 left-0"></div>
                
                {/* Левая серая полоса */}
                <div className="w-2 bg-[#c0c0c0] h-full absolute top-0 left-0"></div>
                
                {/* Правая серая полоса */}
                <div className="w-2 bg-[#c0c0c0] h-full absolute top-0 right-0"></div>

                {/* Кристаллы на поле */}
                {gems.map(gem => {
                  const gemConfig = GEMS[gem.type];
                  if (!gemConfig) return null;
                  return (
                    <div 
                      key={gem.id}
                      className="absolute drop-shadow-lg"
                      style={{
                        left: `${gem.x}%`,
                        top: `${gem.y}%`,
                        width: `${gemConfig.size}%`,
                        height: `${gemConfig.size}%`,
                        transform: 'translate(-50%, -50%)',
                        zIndex: Math.floor(gemConfig.size), // Larger gems appear on top
                        filter: 'drop-shadow(0 4px 3px rgba(0, 0, 0, 0.2))'
                      }}
                    >
                      <img 
                        src={gemConfig.src} 
                        alt={gemConfig.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  );
                })}
                
                {/* Текущий кристалл */}
                {currentGem && (
                  <div 
                    className="absolute drop-shadow-lg"
                    style={{
                      left: `${currentGem.x}%`,
                      top: `${currentGem.y}%`,
                      width: `${GEMS[currentGem.type].size}%`,
                      height: `${GEMS[currentGem.type].size}%`,
                      transform: 'translate(-50%, -50%)',
                      zIndex: 100, // Always on top
                      filter: 'drop-shadow(0 4px 3px rgba(0, 0, 0, 0.2))'
                    }}
                  >
                    <img 
                      src={GEMS[currentGem.type].src} 
                      alt={GEMS[currentGem.type].name} 
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
              </div>
            </div>
            
            {/* Нижняя серая полоса */}
            <div className="h-2 bg-[#c0c0c0] w-full"></div>
          </div>
          
          {/* Bottom gem selector - показывает открытые кристаллы */}
          <div className="w-full mt-4 flex justify-center">
            <div className="bg-white rounded-full py-2 px-3 flex items-center space-x-2 shadow-md">
              {/* Показываем только открытые пользователем кристаллы в порядке от 1 до 10 */}
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((gemId) => {
                // Проверяем, открыт ли этот кристалл
                if (discoveredGemTypes.includes(gemId)) {
                  return (
                    <img 
                      key={gemId} 
                      src={GEMS[gemId].src} 
                      alt={GEMS[gemId].name} 
                      className="w-7 h-7 flex-shrink-0" 
                    />
                  );
                }
                return null;
              })}
              
              {/* Стрелка вправо */}
              <div className="bg-white rounded-full p-1 ml-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 6L15 12L9 18" stroke="#333333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GemFever; 