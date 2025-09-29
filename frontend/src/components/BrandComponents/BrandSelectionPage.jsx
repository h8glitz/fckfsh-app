import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { brandService } from "../../services/api";
import { useData } from "../../context/DataContextMigration";
import { useTranslation } from "../../utils/i18n";

const BrandSelectionPage = () => {
  const navigate = useNavigate();
  const { getAllBrands, getUserBrands, getCachedData, isLoading } = useData();
  const [brands, setBrands] = useState([]);
  const [error, setError] = useState("");
  const [selectingBrand, setSelectingBrand] = useState(null);
  const [joiningBrand, setJoiningBrand] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        // Сначала показываем кэшированные данные если есть
        const cachedBrands = getCachedData('allBrands');
        if (cachedBrands) {
          setBrands(cachedBrands);
        }
        
        // Затем загружаем актуальные данные
        const brandsData = await getAllBrands();
        setBrands(brandsData || []);
        setError("");
      } catch (err) {
        console.error("Ошибка при получении брендов:", err);
        setError("Не удалось загрузить бренды");
      }
    };

    fetchBrands();
  }, []); // Убираем зависимости, чтобы избежать бесконечного цикла

  // Функция для принудительного обновления списка брендов
  const handleRefresh = async () => {
    if (isRefreshing) return;
    
    try {
      setIsRefreshing(true);
      const brandsData = await getAllBrands(true); // Принудительное обновление
      setBrands(brandsData || []);
      setError("");
    } catch (err) {
      console.error("Ошибка при обновлении брендов:", err);
      setError("Не удалось обновить список брендов");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCreateBrand = () => {
    navigate("/create-brand");
  };

  const handleSelectBrand = async (id) => {
    try {
      setSelectingBrand(id);
      
      // Проверяем, не состоит ли пользователь уже в этом бренде
      // Используем кэш если есть
      const cachedUserBrands = getCachedData('userBrands');
      let userBrands;
      
      if (cachedUserBrands) {
        userBrands = cachedUserBrands;
      } else {
        userBrands = await getUserBrands();
      }
      
      const isMember = userBrands.some(brand => brand.id.toString() === id.toString());
      
      if (isMember) {
        // Если пользователь уже член бренда, перенаправляем на страницу бренда
        navigate(`/brand/${id}`);
      } else {
        // Если не член, перенаправляем на страницу подачи заявки
        navigate(`/brand-selected`, {
          state: {
            brand: { id }
          }
        });
      }
    } catch (err) {
      console.error("Ошибка при проверке членства в бренде:", err);
      // В случае ошибки всё равно перенаправляем на BrandSelected
      navigate(`/brand-selected`, {
        state: {
          brand: { id }
        }
      });
    } finally {
      setSelectingBrand(null);
    }
  };

  const handleJoinBrandRequest = async (brandId) => {
    try {
      setJoiningBrand(brandId);
      await brandService.requestJoinBrand(brandId);
      navigate("/main", { state: { message: "Заявка на вступление отправлена!" } });
    } catch (err) {
      console.error("Ошибка при отправке заявки:", err);
      setError(err.message || "Не удалось отправить заявку на вступление");
    } finally {
      setJoiningBrand(null);
    }
  };


  return (
    <div className="font-sans bg-[#f0f0f0] min-h-screen flex flex-col items-center">
      <div className="bg-[#e6e6e6] w-full max-w-md flex-1 px-4 pt-24 pb-8 flex flex-col items-center relative overflow-hidden">
        {/* Заголовок и кнопка добавления */}
        <div className="w-full max-w-[90%] flex items-center justify-between mb-4 relative">
          <div className="w-[30px]"></div> {/* Пустой элемент для баланса */}
          <h1 className="text-[24px] font-gill-bold text-[#000000] text-center absolute left-1/2 -translate-x-1/2">
            {t("title")}
          </h1>
          <div className="flex items-center">
            {/* Кнопка создания бренда */}
            <img
              src="/icons/brand-add.svg"
              alt="Добавить"
              className="w-[30px] h-[30px] cursor-pointer"
              onClick={handleCreateBrand}
            />
          </div>
        </div>

        {/* Сообщение об ошибке */}
        {error && (
          <div className="w-[90%] bg-[#ffebee] text-[#f44336] p-3 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}

        {/* Индикатор загрузки */}
        {isLoading('allBrands') && !isRefreshing && (!brands || brands.length === 0) && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#555]"></div>
          </div>
        )}

        {/* Поясняющий текст */}
        {!isLoading('allBrands') && brands && brands.length === 0 && (
          <div className="text-[14px] font-gill-bold text-[#8e8e8e] mb-6 text-center w-[90%]">
            {t("noBrands")}
          </div>
        )}

        {/* Список брендов */}
        <div className="flex-1 w-full flex flex-col items-center overflow-y-auto pb-20 pt-2">
          {brands && brands.length > 0 && brands.map((brand) => (
            <div
              key={brand.id}
              onClick={() => selectingBrand !== brand.id && handleSelectBrand(brand.id)}
              className={`bg-white p-2 pl-[55px] pr-4 rounded-[2.3rem] w-[100%] max-w-[90%] relative mb-6 cursor-pointer transition-all duration-200 hover:-translate-y-[2px] hover:shadow-md flex items-center ${selectingBrand === brand.id ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {/* Аватар */}
              <div className="w-[80px] h-[80px] rounded-full bg-[#ddd] absolute -left-[18px] overflow-hidden flex items-center justify-center border-2 border-[#333333]">
                {brand.logo ? (
                  <img 
                    src={brand.logo.startsWith('uploads/logos/') 
                      ? `${import.meta.env.VITE_API_URL}${brand.logo}` 
                      : brand.logo}
                    alt="avatar" 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <div className="text-[36px] font-bold text-[#555]">{brand.name.charAt(0)}</div>
                )}
              </div>

              {/* Информация о бренде */}
              <div className="ml-4 flex flex-col justify-center">
                <div className="text-[20px] font-gill-bold text-[#4a4a4a]">{brand.name}</div>
                <div className="flex gap-2 mt-1">
                  <div className="text-[16px] bg-[#ccc] text-[#ffffff] px-2 py-[1px] rounded-full inline-block w-fit font-gill-bold">
                    {brand.level} ур.
                  </div>
                </div>
              </div>

              {/* Участники */}
              <div className="ml-auto text-[0px] text-right">
                <span className="text-[#5f5f5f] font-gill-semibold text-[14px]">Участники:</span>
                <br />
                <span className="text-[#494949] font-gill-bold text-[18px]">
                  {brand.membersCount || 0}/{brand.capacity || 10}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BrandSelectionPage;