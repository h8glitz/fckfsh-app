import React from "react";

const ErrorModal = ({ isOpen, onClose, message, type }) => {
  if (!isOpen) return null;
  let displayMessage = message;
  if (type === "text") {
    displayMessage = (
      <>
        <b>Название/описание</b> не может быть пустым.<br />Пожалуйста, заполните данное поле.
      </>
    );
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-20">
      <div className="flex flex-col items-center justify-center bg-white rounded-[36px] shadow-lg w-[340px] min-h-[170px] p-8">
        <div className="text-center mb-6 text-[#232323] font-extrabold text-xl leading-tight font-['Gill_Sans']">
          {displayMessage}
        </div>
        <button
          onClick={onClose}
          className="bg-[#232323] text-white rounded-[24px] w-[100px] h-[40px] font-bold text-lg shadow-md font-['Gill_Sans']"
        >
          OK
        </button>
      </div>
    </div>
  );
};

export default ErrorModal; 