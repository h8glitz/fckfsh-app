import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { brandService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useAuthReady } from "../hooks/useAuthReady";
import { useTranslation } from "../utils/i18n";

const Footer = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, token } = useAuth();
  const { isReady } = useAuthReady();
  const [userBrand, setUserBrand] = useState(null);
  const [loading, setLoading] = useState(false);
  const [brandFetched, setBrandFetched] = useState(false);
  const { t } = useTranslation();
  
  const footerItems = [
    { name: t("footer.profile"), icon: "/icons/profile.svg", page: "main" },
    { name: t("footer.brands"), icon: "/icons/brands.svg", activeIcon: "/icons/brands-active.svg", page: "brand-selection" },
    { name: t("footer.news"), icon: "/icons/news.svg", page: "news" },
    { name: t("footer.menu"), icon: "/icons/menu.svg", page: "menu" },
    { name: t("footer.friends"), icon: "/icons/friends.svg", page: "friends" },
  ];

  // Слушаем событие успешной авторизации
  useEffect(() => {
    const handleUserAuthenticated = () => {
      console.log("Получено событие успешной авторизации, сбрасываем состояние бренда");
      setBrandFetched(false);
      setUserBrand(null);
    };

    window.addEventListener('userAuthenticated', handleUserAuthenticated);
    return () => window.removeEventListener('userAuthenticated', handleUserAuthenticated);
  }, []);

  // Получаем бренд пользователя при загрузке компонента
  useEffect(() => {
    const fetchUserBrand = async () => {
      // Проверяем, что пользователь авторизован, есть токен и мы еще не загружали бренд
      if (!isAuthenticated || !token || !isReady || brandFetched || loading) {
        if (!isAuthenticated || !token) {
          console.log("Пользователь не авторизован, пропускаем загрузку бренда");
        }
        return;
      }

      try {
        setLoading(true);
        setBrandFetched(true);
        console.log("Загружаем бренд пользователя...");
        const userBrands = await brandService.getUserBrands();
        if (userBrands && userBrands.length > 0) {
          setUserBrand(userBrands[0]); // Берем первый бренд пользователя
          console.log("Бренд пользователя загружен:", userBrands[0].name);
        }
      } catch (err) {
        // Не логируем ошибку 401, так как это нормально для неавторизованных пользователей
        if (err.message && !err.message.includes('401') && !err.message.includes('Требуется авторизация')) {
          console.error("Ошибка при получении бренда пользователя:", err);
        }
        setBrandFetched(false); // Сбрасываем флаг, чтобы можно было повторить попытку
      } finally {
        setLoading(false);
      }
    };

    fetchUserBrand();
  }, [isAuthenticated, token, isReady, brandFetched, loading]);

  // Функция для обработки нажатия на пункт меню "Бренды"
  const handleBrandClick = (e, itemPage) => {
    if (itemPage === "brand-selection" && userBrand) {
      e.preventDefault();
      navigate(`/brand/${userBrand.id}`);
    }
  };

  // Проверка активного пути
  const isActive = (page) => {
    if (page === "main" && pathname === "/") return true;
    return pathname.includes(`/${page}`);
  };

  // Скрываем футер на страницах бренда, но не на странице выбора бренда
  if ((pathname.includes('/brand') && pathname !== '/brand-selection') || 
      pathname.includes('/minigames') || 
      pathname.includes('/brand-invites')) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black flex justify-around items-center py-4 shadow-inner rounded-t-3xl z-50">
      {footerItems.map((item) => {
        const isActivePage = isActive(item.page);
        const isActiveBrandPage =
          item.name === t("footer.brands") && pathname === "/brand";

        return (
          <Link
            key={item.page}
            to={`/${item.page}`}
            onClick={(e) => item.name === t("footer.brands") && handleBrandClick(e, item.page)}
            className="relative flex flex-col items-center text-white text-xs"
          >
            <div
              className={`icon-container flex justify-center items-center transition-all duration-300 ease-in-out ${
                item.name === t("footer.news") || isActiveBrandPage
                  ? "bg-white rounded-full p-1 -mt-2 -translate-y-2 outline outline-black outline-[10px]"
                  : isActivePage 
                  ? "scale-110 brightness-125"
                  : "hover:scale-105 hover:brightness-110"
              }`}
            >
              <img
                src={
                  isActiveBrandPage && item.activeIcon
                    ? item.activeIcon
                    : item.icon
                }
                alt={item.name}
                className={`${
                  item.name === t("footer.news") || isActiveBrandPage
                    ? "w-10 h-10"
                    : "w-8 h-8"
                } transition-transform duration-300 ease-in-out`}
              />
            </div>
            {item.name === t("footer.news") && (
              <span className="font-bold text-gray-300">{item.name}</span>
            )}
          </Link>
        );
      })}
    </div>
  );
};

export default Footer;
