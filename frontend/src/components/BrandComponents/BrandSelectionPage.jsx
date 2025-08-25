import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { brandService } from "../../services/api";
import { useData } from "../../context/DataContext";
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
        const cachedBrands = getCachedData('allBrands');
        if (cachedBrands) {
          setBrands(cachedBrands);
        }
        const brandsData = await getAllBrands();
        setBrands(brandsData);
        setError("");
      } catch (err) {
        console.error("Ошибка при получении брендов:", err);
        setError("Не удалось загрузить бренды");
      }
    };

    fetchBrands();
  }, []); // Убрали getAllBrands и getCachedData из зависимостей

  const handleRefresh = async () => {
    if (isRefreshing) return;
    
    try {
      setIsRefreshing(true);
      const brandsData = await getAllBrands(true);
      setBrands(brandsData);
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
      const cachedUserBrands = getCachedData('userBrands');
      let userBrands;
      
      if (cachedUserBrands) {
        userBrands = cachedUserBrands;
      } else {
        userBrands = await getUserBrands();
      }
      
      const isMember = userBrands.some(brand => brand.id.toString() === id.toString());
      
      if (isMember) {
        navigate(`/brand/${id}`);
      } else {
        navigate(`/brand-selected`, {
          state: {
            brand: { id }
          }
        });
      }
    } catch (err) {
      console.error("Ошибка при проверке членства в бренде:", err);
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
      navigate("/main", { state: { message: t('requestSentSuccess') } });
    } catch (err) {
      console.error("Ошибка при отправке заявки:", err);
      setError(err.message || t('requestSendError'));
    } finally {
      setJoiningBrand(null);
    }
  };


  return (
    <div className="font-sанс bg-[#f0f0f0] min-h-screen flex flex-col items-center">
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
        {isLoading('allBrands') && !isRefreshing && brands.length === 0 && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#555]"></div>
          </div>
        )}

        {/* Поясняющий текст */}
        {!isLoading('allBrands') && brands.length === 0 && (
          <div className="text-[14px] font-gill-bold text-[#8e8e8e] mb-6 text-center w-[90%]">
            {t("noBrands")}
          </div>
        )}

        {/* Список */}
        <div className="w-full max-w-[90%] space-y-3">
          {brands.map((brand) => (
            <div key={brand.id} className="bg-white rounded-full p-4 flex items-center cursor-pointer" onClick={() => handleSelectBrand(brand.id)}>
              <div className="w-16 h-16 rounded-full bg-gray-300 overflow-hidden mr-4"></div>
              <div className="flex-1">
                <div className="text-[#444] font-gill-bold text-[20px]">{brand.name}</div>
                <div className="text-[#5f5f5f] font-gill-semibold text-[14px]">
                  {brand.level} {t('levelShort')}
                </div>
              </div>

              <div className="ml-auto text-[0px] text-right">
                <span className="text-[#5f5f5f] font-gill-semibold text-[14px]">{t('membersShort')}</span>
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