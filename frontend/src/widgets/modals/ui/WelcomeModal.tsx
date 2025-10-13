import React from 'react';
import { useTranslation } from '@/utils/i18n';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ModalOption {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  
  const modalOptions: ModalOption[] = [
    {
      id: "profile",
      title: t("welcomeModal.profile.title"),
      description: t("welcomeModal.profile.description"),
      icon: "/icons/ModalWindow/ModalProfile.svg"
    },
    {
      id: "brands",
      title: t("welcomeModal.brands.title"),
      description: t("welcomeModal.brands.description"),
      icon: "/icons/ModalWindow/ModalBrand.svg"
    },
    {
      id: "news",
      title: t("welcomeModal.news.title"),
      description: t("welcomeModal.news.description"),
      icon: "/icons/ModalWindow/ModalNews.svg"
    },
    {
      id: "menu",
      title: t("welcomeModal.menu.title"),
      description: t("welcomeModal.menu.description"),
      icon: "/icons/ModalWindow/ModalMenu.svg"
    },
    {
      id: "friends",
      title: t("welcomeModal.friends.title"),
      description: t("welcomeModal.friends.description"),
      icon: "/icons/ModalWindow/ModalFriends.svg"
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
            {t("welcomeModal.okButton")}
          </button>
        </div>
      </div>
    </div>
  );
};