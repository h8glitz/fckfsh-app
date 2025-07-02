import React from "react";

const ModalWindow = ({ isOpen, onClose }) => {
  // Modal window content with icons as specified
  const modalOptions = [
    {
      id: "profile",
      title: "Профиль.",
      description: "Здесь ты можешь посмотреть свою статистику, изменить внешний вид своего аватара и управлять настройками профиля.",
      icon: "/icons/ModalWindow/ModalProfile.svg"  // профиль
    },
    {
      id: "brands",
      title: "Бренды.",
      description: "Создай свой собственный бренд одежды и найди свою модную семью! Создавайте уникальные коллекции и покоряйте мир моды вместе.",
      icon: "/icons/ModalWindow/ModalBrand.svg"  // бренды
    },
    {
      id: "news",
      title: "Новости.",
      description: "Здесь ты найдешь свежие новости из мира моды, обзоры коллекций и вдохновение для твоих собственных дизайнерских идей.",
      icon: "/icons/ModalWindow/ModalNews.svg"  // новости
    },
    {
      id: "menu",
      title: "Меню.",
      description: "Все настройки игры, помощь и информация о возможностях находятся здесь. Управляй игрой легко и удобно.",
      icon: "/icons/ModalWindow/ModalMenu.svg"  // меню
    },
    {
      id: "friends",
      title: "Друзья.",
      description: "Добавляй друзей, играйте вместе, обмениваясь идеями и вдохновением.",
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
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalWindow; 