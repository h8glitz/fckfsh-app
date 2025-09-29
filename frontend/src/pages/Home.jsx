import Header from "../components/Header";
import AvatarScene from "../features/avatar/AvatarScene";
import Footer from "../components/Footer";
import ModalWindow from "../components/ModalWindows";
import { useState, useEffect } from "react";
import { authApi } from "@/shared/api";
import { useAuth } from "@/features/auth";

export default function Home() {
  const [showModal, setShowModal] = useState(false);
  const { isAuthenticated, isAuthReady } = useAuth();

  useEffect(() => {
    // Проверяем статус модального окна только если пользователь авторизован
    if (isAuthenticated && isAuthReady) {
      const checkModalStatus = async () => {
        try {
          const response = await authApi.getWelcomeModalStatus();
          // Если hasSeenWelcomeModal равен false, показываем модальное окно
          if (!response.hasSeenWelcomeModal) {
            setShowModal(true);
          }
        } catch (error) {
          console.error("Ошибка при получении статуса модального окна:", error);
        }
      };
      
      checkModalStatus();
    }
  }, [isAuthenticated, isAuthReady]);

  const handleCloseModal = async () => {
    try {
      // Отправляем запрос на обновление статуса
      await authApi.updateWelcomeModalStatus();
      // Скрываем модальное окно
      setShowModal(false);
    } catch (error) {
      console.error("Ошибка при обновлении статуса модального окна:", error);
      // Скрываем модальное окно даже при ошибке, чтобы не блокировать пользователя
      setShowModal(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow p-6 bg-gray-100">
        <AvatarScene />
      </main>
      <Footer />
      <ModalWindow isOpen={showModal} onClose={handleCloseModal} />
    </div>
  );
}
