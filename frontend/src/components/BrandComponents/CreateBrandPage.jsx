import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Loading from "../Loading"; // Используем новый компонент Loading
import { brandService } from "../../services/api";
import { useTranslation } from "../../utils/i18n";

const CreateBrandPage = () => {
  const navigate = useNavigate();
  const [logo, setLogo] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [brandName, setBrandName] = useState("");
  const [brandDescription, setBrandDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useTranslation();
  
  // Проверка наличия бренда при загрузке компонента
  useEffect(() => {
    checkExistingBrand();
  }, []);
  
  // Функция проверки существующего бренда у пользователя
  const checkExistingBrand = async () => {
    try {
      const userBrands = await brandService.getUserBrands();
      if (userBrands && userBrands.length > 0) {
        // У пользователя уже есть бренд, показываем сообщение
        setError(
          <div>
            <p>У вас уже есть бренд!</p>
            <div className="flex flex-col gap-2 mt-2">
              <button 
                className="bg-white text-blue-700 px-4 py-1 rounded-full border border-blue-700"
                onClick={() => navigate(-1)}
              >
                Вернуться назад
              </button>
              <button 
                className="bg-white text-green-700 px-4 py-1 rounded-full border border-green-700"
                onClick={() => navigate(`/brand/${userBrands[0].id}`)}
              >
                Перейти к моему бренду
              </button>
            </div>
          </div>
        );
      }
    } catch (err) {
      console.error("Ошибка при проверке брендов пользователя:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file); // Сохраняем файл для отправки
      setLogo(URL.createObjectURL(file)); // Для превью
    }
  };

  const handleCreateBrand = async () => {
    // Валидация формы
    if (!brandName.trim()) {
      setError("Введите название бренда");
      return;
    }
    
    // Проверка длины названия бренда
    if (brandName.trim().length > 15) {
      setError("Название бренда не должно превышать 15 символов");
      return;
    }
    
    // Проверка минимальной длины названия бренда
    if (brandName.trim().length < 3) {
      setError("Название бренда должно содержать минимум 3 символа");
      return;
    }
    
    // Проверка описания бренда
    if (!brandDescription.trim()) {
      setError("Введите описание бренда");
      return;
    }
    
    // Проверка длины описания бренда
    if (brandDescription.trim().length > 15) {
      setError("Описание бренда не должно превышать 15 символов");
      return;
    }
    
    // Проверка минимальной длины описания бренда
    if (brandDescription.trim().length < 3) {
      setError("Описание бренда должно содержать минимум 3 символа");
      return;
    }
    
    // Проверка наличия логотипа
    if (!logoFile) {
      setError("Загрузите логотип бренда");
      return;
    }
    
    // Проверка формата логотипа
    const allowedFormats = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (logoFile && !allowedFormats.includes(logoFile.type)) {
      setError("Недопустимый формат логотипа. Разрешены: JPEG, PNG, GIF, WEBP");
      return;
    }
    
    // Проверка размера логотипа (не более 2MB)
    if (logoFile && logoFile.size > 2 * 1024 * 1024) {
      setError("Размер логотипа не должен превышать 2MB");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Сначала проверяем, есть ли уже бренд у пользователя
      const userBrands = await brandService.getUserBrands();
      if (userBrands && userBrands.length > 0) {
        setError(
          <div>
            <p>У вас уже есть бренд!</p>
            <div className="flex flex-col gap-2 mt-2">
              <button 
                className="bg-white text-blue-700 px-4 py-1 rounded-full border border-blue-700"
                onClick={() => navigate(-1)}
              >
                Вернуться назад
              </button>
              <button 
                className="bg-white text-green-700 px-4 py-1 rounded-full border border-green-700"
                onClick={() => navigate(`/brand/${userBrands[0].id}`)}
              >
                Перейти к моему бренду
              </button>
            </div>
          </div>
        );
        setLoading(false);
        return;
      }
      
      console.log("Создание бренда с названием:", brandName);
      
      // Формируем объект с данными бренда для отображения в консоли
      const brandData = {
        name: brandName,
        description: brandDescription,
      };
      
      // Отправляем запрос на создание бренда
      const response = await brandService.createBrand({
        name: brandName,
        description: brandDescription,
        logo: logoFile
      });
      
      console.log("Ответ сервера:", response);
      
      // Если бренд успешно создан, переходим на страницу бренда
      navigate(`/brand/${response.brand.id}`);
    } catch (err) {
      console.error("Ошибка при создании бренда:", err);
      
      // Проверяем, не связана ли ошибка с уже существующим брендом
      if (err.message && err.message.includes("уже существует")) {
        setError(
          <div>
            <p>Бренд с именем "{brandName}" уже существует.</p>
            <div className="flex flex-col gap-2 mt-2">
              <button 
                className="bg-white text-blue-700 px-4 py-1 rounded-full border border-blue-700"
                onClick={() => navigate("/brand-selection")}
              >
                К списку брендов
              </button>
              <button 
                className="bg-white text-gray-700 px-4 py-1 rounded-full border border-gray-700"
                onClick={() => {
                  setBrandName("");
                  setError("");
                }}
              >
                Использовать другое имя
              </button>
            </div>
          </div>
        );
      } else if (err.message && err.message.includes("уже есть бренд")) {
        // Для ошибки о том, что у пользователя уже есть бренд
        setError(
          <div>
            <p>У вас уже есть бренд! Вы не можете создать более одного бренда.</p>
            <div className="flex flex-col gap-2 mt-2">
              <button 
                className="bg-white text-blue-700 px-4 py-1 rounded-full border border-blue-700"
                onClick={() => navigate(-1)}
              >
                Вернуться назад
              </button>
            </div>
          </div>
        );
      } else {
        // Для других ошибок сервера
        setError(
          <div>
            <p>{err.message || "Произошла ошибка при создании бренда"}</p>
            <div className="flex flex-col gap-2 mt-2">
              <button 
                className="bg-white text-blue-700 px-4 py-1 rounded-full border border-blue-700"
                onClick={() => navigate("/brand-selection")}
              >
                К списку брендов
              </button>
              <button 
                className="bg-white text-green-700 px-4 py-1 rounded-full border border-green-700"
                onClick={() => handleCreateBrand()}
              >
                Попробовать снова
              </button>
            </div>
          </div>
        );
        
        // После ошибки сервера проверим, не создался ли бренд все-таки
        setTimeout(async () => {
          try {
            const userBrands = await brandService.getUserBrands();
            const newBrand = userBrands.find(brand => 
              brand.name.toLowerCase() === brandName.toLowerCase()
            );
            
            if (newBrand) {
              setError(
                <div>
                  <p>Бренд, похоже, был создан, несмотря на ошибку!</p>
                  <button 
                    className="bg-white text-green-700 mt-2 px-4 py-1 rounded-full border border-green-700"
                    onClick={() => navigate(`/brand/${newBrand.id}`)}
                  >
                    Перейти к моему бренду
                  </button>
                </div>
              );
            }
          } catch (checkError) {
            console.error("Ошибка при проверке создания бренда:", checkError);
          }
        }, 1000);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return <Loading onLoadingComplete={() => setLoading(false)} />;
  }

  return (
    <div className="screen-create-brand font-sans bg-[#e2e2e2] min-h-screen flex">
      <div className="bg-[#e3e3e2] w-full max-w-md mx-auto flex flex-col justify-between min-h-screen relative px-8 py-6 pt-[100px]">
        {/* Кнопка назад */}
        <button 
          className="absolute left-6 top-[70px]"
          onClick={handleBack}
        >
          <img src="/icons/back.svg" alt="Назад" className="w-6 h-6" />
        </button>

        {/* Верхняя часть */}
        <div className="flex flex-col items-center mt-4">
          {/* Заголовок */}
          <div className="text-[28px] font-gill-bold text-[#000000] mb-2 text-center">
            {t("createBrandTitle")}
          </div>

          {/* Подзаголовок */}
          <div className="text-[12px] font-gill-bold text-[#8e8e8e] mb-6 leading-tight text-center w-[70%]">
            {t("createBrandSubtitle")}
          </div>

          {/* Сообщение об ошибке, если есть */}
          {error && (
            <div className="w-full py-2 px-4 mb-4 bg-[#ffebee] text-[#f44336] rounded-lg text-center">
              {error}
            </div>
          )}

          {/* Логотип */}
          <div className="mx-auto mt-2 mb-4 w-[100px] h-[100px] rounded-full bg-white shadow flex items-center justify-center cursor-pointer relative">
            <input
              type="file"
              accept="image/*"
              id="logo-input"
              className="absolute w-full h-full opacity-0 z-10 cursor-pointer"
              onChange={handleLogoChange}
            />
            <img
              src={logo || "/icons/SelectedAvatarBrand.svg"}
              alt={t("logo")}
              className="w-[50px] h-[50px] object-contain"
            />
          </div>

          {/* Метка под логотипом */}
          <div className="text-[20px] font-gill-light text-[#4a4a4a] mb-6 text-center">
            {t("logo")}
          </div>

          {/* Поля ввода */}
          <div className="flex flex-col gap-4 w-full">
            <div>
              <input
                type="text"
                placeholder={t("brandName")}
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-4 py-1 text-[16px] border-2 border-[#888] rounded-full outline-none bg-white font-gill-light text-[#4a4a4a]"
                maxLength={15}
              />
              <div className="text-xs text-right mt-1 text-gray-500">{brandName.length}/15</div>
            </div>
            <div>
              <input
                type="text"
                placeholder={t("brandDescription")}
                value={brandDescription}
                onChange={(e) => setBrandDescription(e.target.value)}
                className="w-full px-4 py-1 text-[16px] border-2 border-[#888] rounded-full outline-none bg-white font-gill-light text-[#4a4a4a]"
                maxLength={15}
              />
              <div className="text-xs text-right mt-1 text-gray-500">{brandDescription.length}/15</div>
            </div>
          </div>
        </div>

        {/* Нижняя часть - кнопка */}
        <div className="mb-24">
          <button
            onClick={handleCreateBrand}
            className="w-full bg-white text-[#4a4a4a] text-[20px] font-gill-bold py-4 rounded-full hover:bg-[#f0f0f0] transition"
          >
            {t("createBrand")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateBrandPage;
