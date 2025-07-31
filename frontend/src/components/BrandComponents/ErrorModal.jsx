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
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{background: 'rgba(0,0,0,0.22)'}}>
      <div
        className="flex flex-col items-center"
        style={{
          width: 340,
          minHeight: 170,
          background: '#fff',
          borderRadius: 36,
          boxShadow: '0 6px 32px 0 rgba(0,0,0,0.10)',
          padding: '32px 24px 24px 24px',
          justifyContent: 'center',
        }}
      >
        <div
          className="text-center mb-6"
          style={{ color: '#232323', fontWeight: 800, fontSize: 20, lineHeight: 1.25, fontFamily: 'Gill Sans, Arial, sans-serif' }}
        >
          {displayMessage}
        </div>
        <button
          onClick={onClose}
          style={{
            background: '#232323',
            color: '#fff',
            borderRadius: 24,
            width: 100,
            height: 40,
            fontWeight: 700,
            fontSize: 18,
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            marginTop: 0,
            letterSpacing: 0,
            fontFamily: 'Gill Sans, Arial, sans-serif',
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
};

export default ErrorModal; 