import React from "react";
import { useTranslation } from "../utils/i18n";

const ModalWindow = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  
  // Modal window content with icons as specified
  const modalOptions = [
    {
      id: "profile",
      title: t("modal.profile.title"),
      description: t("modal.profile.description"),
      icon: "/icons/ModalWindow/ModalProfile.svg"  // профиль
    },
    {
      id: "brands",
      title: t("modal.brands.title"),
      description: t("modal.brands.description"),
      icon: "/icons/ModalWindow/ModalBrand.svg"  // бренды
    },
    {
      id: "news",
      title: t("modal.news.title"),
      description: t("modal.news.description"),
      icon: "/icons/ModalWindow/ModalNews.svg"  // новости
    },
    {
      id: "menu",
      title: t("modal.menu.title"),
      description: t("modal.menu.description"),
      icon: "/icons/ModalWindow/ModalMenu.svg"  // меню
    },
    {
      id: "friends",
      title: t("modal.friends.title"),
      description: t("modal.friends.description"),
      icon: "/icons/ModalWindow/ModalFriends.svg"  // друзья
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="relative bg-white w-[90%] max-w-sm rounded-2xl p-4 mx-auto">
        <div className="space-y-3">
          {modalOptions.map((option) => (
            <div key={option.id} className="flex items-start gap-2">
              <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center">
                <img src={option.icon} alt={option.title} className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-['gill-semibold']">{option.title}</h3>
                <p className="text-[14px] text-gray-600 font-['gill-light']">{option.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 flex justify-center">
          <button
            onClick={onClose}
            className="bg-[#6a6a6a] hover:bg-[#555] text-white font-['gill-bold'] py-1.5 px-8 rounded-full text-sm"
          >
            {t("modal.ok")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalWindow; 