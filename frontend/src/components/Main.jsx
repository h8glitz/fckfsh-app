import { useEffect, useRef, useState } from 'react';
import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import { useSettings } from '../context/SettingsContext'; // импорт контекста
import { useAuth } from '../context/AuthContext'; // импорт контекста авторизации
import { useModels } from '../context/ModelContext'; // импорт контекста моделей
import { useData } from '../context/DataContext'; // импорт контекста данных
import { getTelegramUserData } from '../utils/telegramInitializer'; // импорт утилиты telegram
import SettingsMenu from './SettingsMenu'; // импорт меню
import Inventory from './Inventory'; // импорт компонента инвентаря
import Wardrobe from './Wardrobe'; // импорт компонента гардероба
import Avatar from './Avatar'; // импорт компонента аватара
import LightingControl from './LightingControl'; // импорт компонента управления светом
import Footer from './Footer'; // импорт футера
import ModalWindow from './ModalWindows'; // импорт модального окна
import BanScreen from './BanScreen'; // импорт компонента экрана бана
import { useNavigate } from 'react-router-dom'; // импорт навигатора
import { userItemService, userService, preloadService, authService } from '../services/api'; // сервис предметов пользователя и пользовательский сервис
import { useTranslation } from '../utils/i18n'; // импорт функции перевода

// Сохраненные координаты камеры
const SAVED_CAMERA_POSITION = {
  alpha: 1.53, // горизонтальное вращение
  beta: 1.59,  // вертикальное вращение
  radius: 4.28, // расстояние от цели
  target: new BABYLON.Vector3(0, 1, 0) // целевая точка камеры
};

// Функция для применения освещения ко всем мешам, включая одежду
const applyLightToAllMeshes = (scene) => {
  if (!scene) return;
  scene.meshes.forEach(mesh => {
    // Убедимся, что меш имеет материал
    if (mesh.material) {
      // Включаем прием света для материала
      mesh.material.diffuseColor = mesh.material.diffuseColor || new BABYLON.Color3(1, 1, 1);
      mesh.material.specularColor = mesh.material.specularColor || new BABYLON.Color3(1, 1, 1);
      mesh.material.emissiveColor = mesh.material.emissiveColor || new BABYLON.Color3(0, 0, 0);
      mesh.material.ambientColor = mesh.material.ambientColor || new BABYLON.Color3(0, 0, 0);
      
      // Включаем все флаги освещения для материала
      if (mesh.material.needAlphaBlending && mesh.material.alpha < 1.0) {
        // Если у материала есть прозрачность, убедимся что он правильно обрабатывается
        mesh.material.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
      }
    }
    
    // Включаем получение теней
    mesh.receiveShadows = true;
  });
};

const Main = () => {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showInventory, setShowInventory] = useState(false); // состояние для отображения инвентаря
  const [showWardrobe, setShowWardrobe] = useState(false); // состояние для отображения гардероба
  const [showAvatar, setShowAvatar] = useState(false); // состояние для отображения режима аватара
  const [showLighting, setShowLighting] = useState(false); // состояние для отображения настроек освещения
  // Сохранение масс-мешей надетых предметов
  const [equippedMeshes, setEquippedMeshes] = useState({});
  // Меши и скелет основного аватара
  const [avatarMeshes, setAvatarMeshes] = useState([]);
  const avatarSkeletonRef = useRef(null);
  const avatarMeshesRef = useRef([]);
  const pressTimer = useRef(null);
  // Состояние для награды
  const [canClaim, setCanClaim] = useState(false);
  const [nextRewardTime, setNextRewardTime] = useState(null);
  const [rewardTimer, setRewardTimer] = useState('');
  const [claimLoading, setClaimLoading] = useState(false);
  // Ссылки на источники света
  const hemisphericLightRef = useRef(null);
  const pointLightRef = useRef(null);
  // Настройки света
  const [lightSettings, setLightSettings] = useState(() => {
    try {
      const savedSettings = localStorage.getItem('lightSettings');
      if (savedSettings) {
        return JSON.parse(savedSettings);
      }
    } catch (error) {
      console.error('Ошибка загрузки настроек света:', error);
    }
    return { // Default settings if nothing is found or an error occurs
      hemisphericIntensity: 0.7,
      pointIntensity: 0.5,
      pointPositionY: 5,
      ambientColor: '#ffffff'
    };
  });
  const [showModalWindow, setShowModalWindow] = useState(false); // состояние для отображения модального окна

  // Получаем данные из контекста моделей
  const { avatarData, getLoadedModel, initialLoadComplete, hasLoadedModel, addLoadedModel } = useModels();

  const { theme, language } = useSettings(); // получаем тему и язык
  const { user, updateUser, isAuthenticated } = useAuth(); // получаем данные пользователя из контекста авторизации
  const { getUserBalance, getCachedData, isLoading } = useData(); // получаем функции из контекста данных
  const { t } = useTranslation(); // получаем функцию перевода
  const navigate = useNavigate();
  const [telegramUser, setTelegramUser] = useState(null);

  // Состояние для валюты пользователя
  const [userCurrency, setUserCurrency] = useState({
    coins: user?.coins || 0,
    donateCoins: user?.donate_coins || 0,
    isLoading: false
  });

  // Получение данных из Telegram при инициализации
  useEffect(() => {
    const tgUserData = getTelegramUserData();
    if (tgUserData) {
      setTelegramUser(tgUserData);
    }
  }, []);
  
  // Проверяем доступность награды при загрузке
  useEffect(() => {
    checkRewardAvailability();
  }, []);

  // Обновление данных о валюте
  useEffect(() => {
    if (!user?.id || !isAuthenticated) {
      // Если пользователь не аутентифицирован, очищаем валюту
      setUserCurrency({
        coins: 0,
        donateCoins: 0,
        isLoading: false
      });
      return;
    }

    // Инициализация данных о валюте из пользователя
    setUserCurrency({
      coins: user?.coins || 0,
      donateCoins: user?.donate_coins || 0,
      isLoading: false
    });

    // Первичная загрузка баланса
    fetchUserBalance();

    // Создаем интервал для обновления данных о балансе
    const balanceInterval = setInterval(fetchUserBalance, 15000); // каждые 15 секунд

    return () => {
      clearInterval(balanceInterval);
    };
  }, [user?.id, isAuthenticated]);

  // Также обновляем состояние валюты при изменении данных пользователя
  useEffect(() => {
    setUserCurrency(prev => ({
      ...prev,
      coins: user?.coins || prev.coins,
      donateCoins: user?.donate_coins || prev.donateCoins
    }));
  }, [user?.coins, user?.donate_coins]);

  // Функция для загрузки баланса пользователя
  const fetchUserBalance = async () => {
    if (!user?.id || !isAuthenticated) {
      console.log('Пользователь не аутентифицирован, пропускаем загрузку баланса');
      return;
    }

    try {
      setUserCurrency(prev => ({ ...prev, isLoading: true }));
      
      // Проверяем кэш сначала
      const cachedBalance = getCachedData('userBalance');
      if (cachedBalance) {
        setUserCurrency({
          coins: cachedBalance.coins || 0,
          donateCoins: cachedBalance.donate_coins || 0,
          isLoading: false
        });
      }
      
      // Затем обновляем из API
      const balance = await getUserBalance(true);
      if (balance) {
        setUserCurrency({
          coins: balance.coins || 0,
          donateCoins: balance.donate_coins || 0,
          isLoading: false
        });
      } else {
        // Если баланс не получен (пользователь не аутентифицирован)
        setUserCurrency(prev => ({ ...prev, isLoading: false }));
      }
    } catch (err) {
      console.error('Ошибка при загрузке баланса:', err);
      setUserCurrency(prev => ({ ...prev, isLoading: false }));
    }
  };
  
  // Функция для проверки доступности награды
  const checkRewardAvailability = async () => {
    try {
      const response = await userService.checkRewardStatus();
      setCanClaim(response.canClaim);
      if (!response.canClaim && response.nextReward) {
        setNextRewardTime(response.nextReward.timestamp);
      } else {
        setNextRewardTime(null);
      }
    } catch (error) {
      console.error("Ошибка при проверке статуса награды:", error);
    }
  };
  
  // Обновляем таймер каждую секунду
  useEffect(() => {
    if (!nextRewardTime) return;
    
    const updateTimer = () => {
      const now = Date.now();
      const timeLeft = nextRewardTime - now;
      
      if (timeLeft <= 0) {
        setCanClaim(true);
        setRewardTimer('');
        setNextRewardTime(null);
        return;
      }
      
      // Форматируем оставшееся время
      const hours = Math.floor(timeLeft / (1000 * 60 * 60));
      const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
      
      setRewardTimer(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    };
    
    updateTimer(); // Вызываем сразу для инициализации
    const timerId = setInterval(updateTimer, 1000);
    
    return () => clearInterval(timerId);
  }, [nextRewardTime]);

  // Функция для принудительной установки камеры в дефолтное положение
  const applyDefaultCameraPosition = () => {
    if (cameraRef.current) {
      const camera = cameraRef.current;
      
      // Принудительно устанавливаем все параметры камеры
      camera.alpha = SAVED_CAMERA_POSITION.alpha;
      camera.beta = SAVED_CAMERA_POSITION.beta;
      camera.radius = SAVED_CAMERA_POSITION.radius;
      
      // Устанавливаем точку фокуса камеры
      const target = SAVED_CAMERA_POSITION.target;
      camera.setTarget(new BABYLON.Vector3(target.x, target.y, target.z));
    }
  };

  // Функция для обновления освещения
  const updateSceneLighting = () => {
    if (sceneRef.current) {
      applyLightToAllMeshes(sceneRef.current);
    }
  };

  // Обновление настроек света
  const updateLightSettings = (key, value) => {
    setLightSettings(prev => ({
      ...prev,
      [key]: value
    }));
    // Сохраняем настройки в localStorage
    localStorage.setItem('lightSettings', JSON.stringify({
      ...lightSettings,
      [key]: value
    }));
    
    // Обновляем освещение всех объектов сцены
    updateSceneLighting();
  };


  // Проверяем статус модального окна
  useEffect(() => {
    if (isAuthenticated) {
      const checkModalStatus = async () => {
        try {
          const response = await authService.getWelcomeModalStatus();
          // Если hasSeenWelcomeModal равен false, показываем модальное окно
          if (!response.hasSeenWelcomeModal) {
            setShowModalWindow(true);
          }
        } catch (error) {
          console.error("Ошибка при получении статуса модального окна:", error);
        }
      };
      
      checkModalStatus();
    }
  }, [isAuthenticated]);

  // Управление свайпами Telegram Web App
  useEffect(() => {
    if (window.Telegram && window.Telegram.WebApp) {
      if (showWardrobe || showAvatar) {
        window.Telegram.WebApp.disableVerticalSwipes(true);
      } else {
        window.Telegram.WebApp.disableVerticalSwipes(false);
      }
    }
    return () => {
      if (window.Telegram && window.Telegram.WebApp) {
        window.Telegram.WebApp.disableVerticalSwipes(false); // Убедимся, что свайпы включены при размонтировании
      }
    };
  }, [showWardrobe, showAvatar]);

  // Babylon.js setup
  useEffect(() => {
    // Если 3D-модели ещё не загружены, ждём загрузки
    if (!initialLoadComplete) {
      console.log('Ожидаем завершения загрузки моделей...');
      return;
    }
    
    // Создаём новый движок и сцену - использование существующих может вызывать проблемы с контекстами
    console.log('Создаём новые объекты Babylon.js в Main');
    if (!canvasRef.current) {
      console.error('Canvas element is not available for Babylon.js initialization.');
      return;
    }
const engine = new BABYLON.Engine(canvasRef.current, true);
    const scene = new BABYLON.Scene(engine);
    // Устанавливаем прозрачный фон для сцены Babylon.js
    scene.clearColor = new BABYLON.Color4(0, 0, 0, 0);
    
    // Сохраняем сцену в реф
    sceneRef.current = scene;

    // Создаем камеру с дефолтными координатами
    const camera = new BABYLON.ArcRotateCamera(
      'Camera',
      SAVED_CAMERA_POSITION.alpha,
      SAVED_CAMERA_POSITION.beta,
      SAVED_CAMERA_POSITION.radius,
      SAVED_CAMERA_POSITION.target,
      scene
    );
    cameraRef.current = camera;
    
    camera.attachControl(canvasRef.current, true);
    camera.minZ = 0.1;
    camera.wheelDeltaPercentage = 0.01;
    camera.upperRadiusLimit = SAVED_CAMERA_POSITION.radius;
    camera.lowerRadiusLimit = SAVED_CAMERA_POSITION.radius;
    camera.useBouncingBehavior = false;
    camera.panningSensibility = 0;
    camera.upperBetaLimit = 1.86;
    camera.lowerBetaLimit = 0.1;

    // Принудительное применение дефолтных координат
    setTimeout(() => {
      applyDefaultCameraPosition();
    }, 100);

    // Создание основного света (изначально без учета lightSettings, чтобы не пересоздавать сцену)
    const light = new BABYLON.HemisphericLight('light', new BABYLON.Vector3(0, 1, 0), scene);
    hemisphericLightRef.current = light;
    
    // Всегда загружаем модель напрямую, а не используем кэш
    // Это предотвращает ошибки "isEnabled is not a function" при клонировании мешей между разными сценами
    console.log('Загружаем модель аватара напрямую');
    
    BABYLON.SceneLoader.ImportMesh(
      "",
      "/3D/",
      "Scene.glb",
      scene,
      (meshes, particleSystems, skeletons) => {
        // Сохраняем основной аватар для привязки одежды
        setAvatarMeshes(meshes);
        avatarMeshesRef.current = meshes;
        if (skeletons && skeletons.length > 0) {
          avatarSkeletonRef.current = skeletons[0];
        }
        
        console.log("Model loaded successfully:", meshes.length, "meshes");
        
        // После загрузки модели снова принудительно применяем дефолтные координаты
        setTimeout(() => {
          applyDefaultCameraPosition();
        }, 200);
        
        scene.createDefaultEnvironment({
          createGround: false,
          createSkybox: false
        });

        // Добавляем точечный свет (изначально без учета lightSettings)
        const pointLight = new BABYLON.PointLight(
          "pointLight",
          new BABYLON.Vector3(0, 5, 0),
          scene
        );
        pointLightRef.current = pointLight;

        // Применяем освещение ко всем мешам после загрузки модели
        applyLightToAllMeshes(scene);

        // Загрузка ранее экипированных предметов после загрузки аватара
        if (user?.id) {
          userItemService.getUserEquippedItems(user.id)
            .then(result => {
              const itemsBySlot = result?.equippedItems;
              if (itemsBySlot && typeof itemsBySlot === 'object') {
                Object.entries(itemsBySlot).forEach(([slot, items]) => {
                  if (Array.isArray(items)) {
                    items.forEach(item => {
                      const modelPath = item.model3d;
                      if (modelPath) {
                        handleEquipItem(slot, modelPath);
                      }
                    });
                  }
                });
              } else {
                console.warn('Некорректная структура данных экипированных предметов:', result);
              }
            })
            .catch(err => console.error('Ошибка загрузки экипированных предметов:', err));
        } else {
          console.warn('User not logged in – skipping loading equipped items.');
        }
      },
      (progress) => {
        // Загрузка модели отслеживается через прогресс
        if (progress.lengthComputable) {
          const percentage = (progress.loaded * 100 / progress.total).toFixed(2);
          console.log(`Loading model: ${percentage}%`);
        }
      },
      (scene, message, exception) => {
        // Обработка ошибок
        console.error("Error loading model:", message, exception);
      }
    );

    // Сброс камеры после импорта модели
    setTimeout(() => {
      applyDefaultCameraPosition();
    }, 500);

    engine.runRenderLoop(() => {
      scene.render();
    });

    window.addEventListener('resize', () => {
      engine.resize();
    });

    return () => {
      if (engine) {
        engine.stopRenderLoop();
        // Полностью освобождаем ресурсы сцены и движка при размонтировании
        setTimeout(() => {
          scene.dispose();
          engine.dispose();
        }, 0);
      }
    };
  }, [initialLoadComplete, user?.id]); // Убрана зависимость от lightSettings, добавлена безопасная проверка

  // Отдельный useEffect для обновления света при изменении lightSettings
  useEffect(() => {
    if (hemisphericLightRef.current && pointLightRef.current) {
      hemisphericLightRef.current.intensity = lightSettings.hemisphericIntensity || 0.7;
      if (lightSettings.ambientColor) {
        hemisphericLightRef.current.diffuse = BABYLON.Color3.FromHexString(lightSettings.ambientColor);
        hemisphericLightRef.current.groundColor = BABYLON.Color3.FromHexString(lightSettings.ambientColor).scale(0.5);
        hemisphericLightRef.current.specular = BABYLON.Color3.FromHexString(lightSettings.ambientColor).scale(0.7);
      }
      pointLightRef.current.intensity = lightSettings.pointIntensity || 0.5;
      pointLightRef.current.position.y = lightSettings.pointPositionY || 5;
      // Обновляем освещение всех объектов сцены
      updateSceneLighting();
    }
  }, [lightSettings]); // Зависимость только от lightSettings

  // Сохранение lightSettings в localStorage при их изменении
  useEffect(() => {
    localStorage.setItem('lightSettings', JSON.stringify(lightSettings));
  }, [lightSettings]);

  // Добавляем обработчик для клавиши "E"
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Не реагируем, если открыты другие окна
      if (showWardrobe || showAvatar || showInventory || showSettings || showLighting) {
        return;
      }
      
      // Показываем/скрываем меню по нажатию на 'e' или 'E'
      if (event.key.toLowerCase() === 'e') {
        setShowOverlay(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showWardrobe, showAvatar, showInventory, showSettings, showLighting]);

  // Определяем данные пользователя с приоритетом на базу данных
  const displayName = user?.username || telegramUser?.username || 'user';
  const displayAvatar = user?.avatar || telegramUser?.photoUrl || "/static/icons/default-avatar.png";
  const userLevel = user?.level || 1;

  // Долгое нажатие для показа интерфейса
  const handlePressStart = () => {
    if (!showOverlay) {
      pressTimer.current = setTimeout(() => {
        setShowOverlay(true);
      }, 2000);
    }
  };

  const handlePressEnd = () => {
    clearTimeout(pressTimer.current);
  };
  
  // Обработчик нажатия на кнопку инвентаря
  const handleOpenInventory = () => {
    setShowInventory(true);
    setShowOverlay(false);
  };
  
  // Обработчик нажатия на кнопку гардероба
  const handleOpenWardrobe = () => {
    // Получаем доступ к API Telegram Web App
    if (window.Telegram && window.Telegram.WebApp) {
      // Показываем уведомление
      window.Telegram.WebApp.showPopup({
        title: t("unavailable"),
        message: t("unavailableMessage"),
        buttons: [{ type: "ok" }]
      });
    } else {
      // Если Telegram API недоступно, показываем обычный alert
      alert(t("unavailableMessage"));
    }
    // Закрываем меню после нажатия
    setShowOverlay(false);
  };

  // Обработчик нажатия на кнопку аватара
  const handleOpenAvatar = () => {
    setShowAvatar(true);
    setShowOverlay(false);
  };

  // Обработчик нажатия на кнопку фона
  const handleOpenBackground = () => {
    // Получаем доступ к API Telegram Web App
    if (window.Telegram && window.Telegram.WebApp) {
      // Показываем уведомление
      window.Telegram.WebApp.showPopup({
        title: t("unavailable"),
        message: t("unavailableMessage"),
        buttons: [{ type: "ok" }]
      });
    } else {
      // Если Telegram API недоступно, показываем обычный alert
      alert(t("unavailableMessage"));
    }
    // Закрываем меню после нажатия
    setShowOverlay(false);
  };

  // Обработчик закрытия гардероба
  const handleCloseWardrobe = () => {
    setShowWardrobe(false);
  };

  // Обработчик закрытия аватара
  const handleCloseAvatar = () => {
    setShowAvatar(false);
  };

  // Функция для надевания модели 3D на аватар
  const handleEquipItem = (slot, model3dPath) => {
    console.log(`handleEquipItem: slot=${slot}, path=${model3dPath}`, { avatarMeshes, sceneRef });
    const scene = sceneRef.current;
    if (!scene) return;
    
    // Удаляем предыдущие модели для слота
    if (equippedMeshes[slot]) {
      equippedMeshes[slot].forEach(mesh => mesh.dispose());
    }
    
    // Если путь к модели не передан, очищаем слот и выходим
    if (!model3dPath) {
      setEquippedMeshes(prev => ({ ...prev, [slot]: [] }));
      return;
    }
    
    // Определяем полный URL к модели
    let modelUrl = model3dPath;
    if (!/^https?:\/\//.test(modelUrl)) {
      modelUrl = window.location.origin + model3dPath;
    }
    console.log(`handleEquipItem modelUrl: ${modelUrl}`);
    
    // Всегда загружаем модель напрямую, это избегает проблем с клонированием
    console.log(`Загружаем модель для слота ${slot} напрямую:`, modelUrl);
    
    // Загружаем новую модель по абсолютному URL
    BABYLON.SceneLoader.ImportMesh(
      '',
      '',
      modelUrl,
      scene,
      (meshes, particleSystems, skeletons) => {
        console.log(`Loaded clothing for slot ${slot}:`, meshes);
        // Привязываем одежду к основной модели аватара
        meshes.forEach(mesh => {
          if (avatarMeshesRef.current[0]) mesh.parent = avatarMeshesRef.current[0];
          if (avatarSkeletonRef.current) mesh.skeleton = avatarSkeletonRef.current;
          
          // Убедимся, что меш получает освещение
          if (mesh.material) {
            mesh.material.diffuseColor = mesh.material.diffuseColor || new BABYLON.Color3(1, 1, 1);
            mesh.material.specularColor = mesh.material.specularColor || new BABYLON.Color3(0.2, 0.2, 0.2);
            mesh.material.emissiveColor = mesh.material.emissiveColor || new BABYLON.Color3(0, 0, 0);
            
            // Включаем все флаги освещения
            mesh.receiveShadows = true;
          }
        });
        setEquippedMeshes(prev => ({ ...prev, [slot]: meshes }));
        
        // Обновляем освещение всех объектов сцены
        updateSceneLighting();
      },
      null,
      (scene, message, exception) => {
        console.error('Ошибка загрузки модели:', message, exception);
      }
    );
  };

  // Обработчик нажатия на кнопку "Забрать!"
  const handleClaim = async () => {
    if (!canClaim || claimLoading) return;
    
    try {
      setClaimLoading(true);
      const response = await userService.claimReward(language);
      
      if (response.success) {
        // Обновляем данные пользователя
        updateUser({ ...user, coins: response.newBalance });
        
        // Обновляем состояние валюты
        setUserCurrency(prev => ({
          ...prev,
          coins: response.newBalance
        }));
        
        // Показываем уведомление об успехе через Telegram API или alert
        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.showPopup({
            title: t("claimSuccess"),
            message: response.message,
            buttons: [{ type: "ok" }]
          });
        } else {
          alert(response.message);
        }
        
        // Обновляем состояние
        setCanClaim(false);
        setNextRewardTime(response.nextRewardTime);
        
        // Принудительно обновляем баланс из API
        fetchUserBalance();
      }
    } catch (error) {
      console.error("Ошибка при получении награды:", error);

      let errorMessage = t("errorClaim");
      if (error.response && error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      // Показываем сообщение об ошибке
      if (window.Telegram?.WebApp) {
        let buttons;
        // Если сообщение об ошибке указывает на необходимость подписки, показываем только кнопку "Перейти в канал".
        if (errorMessage.includes('@fckfsh')) {
          buttons = [{
            id: 'go_to_channel',
            text: 'Перейти в канал',
          }];
        } else {
          // Для всех остальных ошибок показываем стандартную кнопку "Ok".
          buttons = [{ type: "ok" }];
        }

        window.Telegram.WebApp.showPopup({
          title: t("error"),
          message: errorMessage,
          buttons: buttons
        }, (buttonId) => {
          if (buttonId === 'go_to_channel') {
            window.Telegram.WebApp.openTelegramLink('https://t.me/fckfsh');
          }
        });
      } else {
        alert(errorMessage);
      }
    } finally {
      setClaimLoading(false);
    }
  };

  // Обработчик нажатия на кнопку управления светом
  const handleOpenLighting = () => {
    setShowLighting(true);
    setShowOverlay(false);
  };

  // Обработчик закрытия управления светом
  const handleCloseLighting = () => {
    setShowLighting(false);
  };

  // Улучшенный эффект для управления отображением футера
  useEffect(() => {
    // Находим все элементы футера (может быть несколько из-за роутинга)
    const footerElements = document.querySelectorAll('.fixed.bottom-0');
    
    if (footerElements.length > 0) {
      // Применяем стиль ко всем найденным футерам
      footerElements.forEach(footer => {
        // Скрываем футер при открытии гардероба или аватара
        if (showWardrobe || showAvatar) {
          footer.style.display = 'none';
        } else {
          footer.style.display = 'flex';
        }
      });
    }

    // Очистка при размонтировании
    return () => {
      footerElements.forEach(footer => {
        footer.style.display = 'flex';
      });
    };
  }, [showWardrobe, showAvatar]);

  // Обработчик закрытия модального окна
  const handleCloseModalWindow = async () => {
    try {
      // Отправляем запрос на обновление статуса
      await authService.updateWelcomeModalStatus();
      // Скрываем модальное окно
      setShowModalWindow(false);
    } catch (error) {
      console.error("Ошибка при обновлении статуса модального окна:", error);
      // Скрываем модальное окно даже при ошибке, чтобы не блокировать пользователя
      setShowModalWindow(false);
    }
  };

  return (
    <div
      id="screen-main"
      className={`flex flex-col relative overflow-hidden min-h-screen ${
        theme === 'dark' ? 'bg-[#111]' : 'bg-[#e1e1e1]'
      }`}
      onMouseDown={!(showWardrobe || showAvatar) ? handlePressStart : undefined}
      onMouseUp={!(showWardrobe || showAvatar) ? handlePressEnd : undefined}
      onTouchStart={!(showWardrobe || showAvatar) ? handlePressStart : undefined}
      onTouchEnd={!(showWardrobe || showAvatar) ? handlePressEnd : undefined}
    >
      {user?.isBanned ? (
        <BanScreen />
      ) : (
        <>
          {/* Canvas с 3D моделью всегда показывается */}
          <div className="center-content absolute inset-0 w-full h-full">
            <div className="character-container w-full h-full">
              <div id="avatar-3d-container" className="w-full h-full relative">
                <canvas ref={canvasRef} className="w-full h-full" />
              </div>
            </div>
          </div>

          {/* Кнопка админа по центру слева */}
{!(showWardrobe || showAvatar || showInventory || showSettings || showOverlay) && (user?.role === 'admin' || user?.role === 'moderator' || user?.role === 'editor') && (
            <div className="absolute top-1/2 left-4 transform -translate-y-1/2 z-10">
              <div
                className="flex flex-col items-center cursor-pointer"
                onClick={() => navigate('/admin')}
              >
                <div className="w-12 h-12 bg-red-600 rounded-full flex justify-center items-center shadow-md">
                  <img src="/icons/brand-invite.svg" alt="Admin" className="w-6 h-6 text-white" />
                </div>
<span className="mt-1 text-[#515151] text-[12px] font-gill-bold px-2 font-bold rounded-full">
  {user?.role === 'admin' ? 'Admin' : user?.role === 'moderator' ? 'Moderator' : 'Editor'}
</span>
              </div>
            </div>
          )}

          {/* Кнопка "Забрать!" справа по центру */}
          {!(showWardrobe || showAvatar || showInventory || showSettings || showOverlay) && (
            <div className="absolute top-1/2 right-1 transform -translate-y-1/2 z-10 mt-custom mr-custom">
              <div
                className={`flex flex-col items-center cursor-pointer pb-32 ${!canClaim ? 'opacity-70' : ''}`}
                onClick={handleClaim}
              >
                <div className={`w-14 h-14 bg-white rounded-full flex flex-col justify-center items-center ml-12 shadow-md border-2 ${canClaim ? 'border-[#111]' : 'border-[#666]'}`}>
                  <img src="/icons/free.svg" alt={t("claim")} className={`w-10 h-10 ${claimLoading ? 'animate-pulse' : ''}`} />
                </div>
                <span className="mt-1 ml-12 text-[#515151] text-[16px] font-gill-bold px-2 font-bold rounded-full">
                  {canClaim ? t("claim") : rewardTimer}
                </span>
              </div>
            </div>
          )}

          {/* Интерфейс показывается только когда не открыты специальные окна */}
          {!(showWardrobe || showAvatar) && (
            <>
              {showInventory ? (
                <div className="absolute inset-0 z-50">
                  <Inventory onClose={() => setShowInventory(false)} onEquip={handleEquipItem} title={t('inventory')} />
                </div>
              ) : (
                <>
          {!showOverlay && !showSettings && (
            <header className="top-bar w-full fixed top-0 left-0 flex justify-between items-center p-[70px_20px] box-border z-10">
              {/* Header */}
              <div className="left-section flex items-center">
                <div className="avatar-wrapper relative grid transform translate-y-5 items-center justify-center">
                  <img
                    src={displayAvatar}
                    alt="User Avatar"
                    className="avatar w-20 h-20 rounded-full border-2 border-[#111] shadow-lg"
                  />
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
                {userCurrency.isLoading || isLoading('userBalance') ? (
                  <div className="absolute -top-4 right-0 text-xs text-gray-500 animate-pulse">
                    Обновление...
                  </div>
                ) : null}
                
                {/* Баланс донат-монет (сапфиры) */}
                <div
                  className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative"
                  onClick={fetchUserBalance}
                >
                  <img className="money-icon w-8 h-5" src="/icons/saphire.svg" alt="Saphire" />
                  <span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.donateCoins}</span>
                </div>
                
                {/* Баланс обычных монет (глэмы) */}
                <div
                  className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative"
                  onClick={fetchUserBalance}
                >
                  <img className="money-icon w-7 h-5" src="/icons/glam.svg" alt="Money" />
                  <span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.coins}</span>
                </div>
                
                <div
                  onClick={() => setShowSettings(true)}
                  className="settings-icon w-12 h-12 bg-black rounded-full flex justify-center items-center translate-y-1 cursor-pointer shadow-md"
                >
                  <img src="/icons/settings.svg" alt="Settings" className="w-[70%] h-[100%]" />
                </div>
              </div>
            </header>
          )}

                {showOverlay && (
                  <>
                      <div className="absolute top-1/2 left-4 transform -translate-y-1/2 flex flex-col gap-6 z-20">
                        <IconWithLabel
                          label={t("wardrobe")}
                          icon="/icons/wardrobe.svg"
                          onClick={handleOpenWardrobe}
                        />
                        <IconWithLabel
                          label={t("inventory")}
                          icon="/icons/inventory.svg"
                          onClick={handleOpenInventory}
                        />
                        <IconWithLabel
                          label={t("background")}
                          icon="/icons/background.svg"
                          onClick={handleOpenBackground}
                        />
                      </div>
                      <div className="absolute top-1/2 right-4 transform -translate-y-1/2 flex flex-col gap-6 z-20">
                        <IconWithLabel label={t("hide")} icon="/icons/hide.svg" onClick={() => setShowOverlay(false)} />
                        <IconWithLabel
                          label={t("avatar")}
                          icon="/icons/avatar.svg"
                          onClick={handleOpenAvatar}
                        />
                    </div>
                  </>
                )}

                {showSettings && <SettingsMenu onClose={() => setShowSettings(false)} />}
                </>
              )}
              
              {/* Футер рендерится только когда не показан инвентарь */}
              {!showInventory && <Footer />}
            </>
          )}
          
          {/* Гардероб показывается поверх всего, но только 3D модель остается видимой */}
          {showWardrobe && (
            <div className="absolute inset-0 z-50">
              <Wardrobe onClose={handleCloseWardrobe} />
              </div>
          )}

          {/* Аватар показывается поверх всего, но только 3D модель остается видимой */}
          {showAvatar && (
            <div className="absolute inset-0 z-50">
              <Avatar
                onClose={handleCloseAvatar}
                lightingControl={
                  <LightingControl
                    hemisphericLight={hemisphericLightRef.current}
                    pointLight={pointLightRef.current}
                    updateLightSettings={updateLightSettings}
                  />
                }
              />
            </div>
          )}

          {/* Модальное окно при первом посещении */}
          <ModalWindow isOpen={showModalWindow} onClose={handleCloseModalWindow} />
        </>
      )}
    </div>
  );
};

const IconWithLabel = ({ label, icon, fillCircle = false, onClick, onMouseDown, onMouseUp, onTouchStart, onTouchEnd }) => (
  <div 
    className="flex flex-col items-center text-black text-sm"
    onClick={onClick}
    onMouseDown={onMouseDown}
    onMouseUp={onMouseUp}
    onTouchStart={onTouchStart}
    onTouchEnd={onTouchEnd}
  >
    <div className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md ${!fillCircle ? 'p-2' : ''}`}>
      <img src={icon} alt={label} className={`${fillCircle ? 'w-14 h-14' : 'w-10 h-10'}`} />
    </div>
    <span className="mt-1 text-white text-xs">{label}</span>
  </div>
);

export default Main;
