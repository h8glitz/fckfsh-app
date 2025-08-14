import React from "react";
import { useTranslation } from "../../utils/i18n";

const ErrorModal = ({ isOpen, onClose, message, type }) => {
  const { t } = useTranslation();
  
  if (!isOpen) return null;

  let displayMessage;
  if (type === "text") {
    displayMessage = (
      <>
        <span className="font-gill-bold text-[#000000]">{t("errorModal.titleRequired")}</span>
        <span className="font-gill-light text-[#434343]">{t("errorModal.titleRequiredMessage")}</span>
      </>
    );
  } else if (type === "message") {
    displayMessage = <span className="font-gill-light">{message}</span>;
  } else {
    displayMessage = (
      <>
        <span className="font-gill-bold text-[#000000]">Фотография не может быть пустой. </span>
        <span className="font-gill-light text-[#434343]">Пожалуйста, добавьте фотографию бренда.</span>
      </>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-20">
      <div className="flex flex-col items-center justify-center bg-white rounded-[36px] shadow-lg w-[340px] min-h-[170px] p-8">
        <div className="text-center mb-6 text-xl leading-tight">
          {displayMessage}
        </div>
        <button
          onClick={onClose}
          className="bg-[#232323] text-[#ffffff] rounded-[24px] w-[100px] h-[40px] font-gill-bold text-lg shadow-md"
        >
          {t("errorModal.okButton")}
        </button>
      </div>
    </div>
  );
};

export default ErrorModal;