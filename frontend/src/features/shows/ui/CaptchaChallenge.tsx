import React, { useState, useEffect } from 'react';
import { CaptchaType } from '../model/types';

interface CaptchaChallengeProps {
  captchaType: CaptchaType;
  onSolve: (answer: string) => void;
  onCancel?: () => void;
}

/**
 * CaptchaChallenge component
 * Renders different captcha types based on captchaType prop
 * Visual styling from legacy ShowStage.jsx
 */
export const CaptchaChallenge: React.FC<CaptchaChallengeProps> = ({
  captchaType,
  onSolve,
  onCancel,
}) => {
  const [buttonColor, setButtonColor] = useState<'red' | 'green'>('red');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [mathQuestion, setMathQuestion] = useState('');
  const [mathAnswer, setMathAnswer] = useState('');
  const [memoryNumber, setMemoryNumber] = useState('');
  const [showMemoryInput, setShowMemoryInput] = useState(false);

  useEffect(() => {
    generateCaptcha();
  }, [captchaType]);

  const generateCaptcha = () => {
    switch (captchaType) {
      case CaptchaType.ButtonColor:
        setButtonColor('red');
        setTimeout(() => {
          setButtonColor('green');
        }, Math.random() * 3000 + 2000);
        break;
      
      case CaptchaType.Text:
        const code = Math.random().toString(36).substring(2, 8).toUpperCase();
        setCaptchaCode(code);
        break;
      
      case CaptchaType.Math:
        const a = Math.floor(Math.random() * 20) + 1;
        const b = Math.floor(Math.random() * 20) + 1;
        setMathQuestion(`${a} + ${b} = ?`);
        setMathAnswer((a + b).toString());
        break;
      
      case CaptchaType.Memory:
        const number = Math.floor(Math.random() * 9000) + 1000;
        setMemoryNumber(number.toString());
        setShowMemoryInput(false);
        setTimeout(() => {
          setMemoryNumber('');
          setShowMemoryInput(true);
        }, 3000);
        break;
    }
  };

  const handleButtonClick = () => {
    if (buttonColor === 'green') {
      onSolve('green');
    } else {
      alert('Подождите, пока кнопка станет зеленой!');
    }
  };

  const handleSubmit = () => {
    let isCorrect = false;
    
    if (captchaCode && captchaInput.toUpperCase() === captchaCode) {
      isCorrect = true;
    } else if (mathAnswer && captchaInput === mathAnswer) {
      isCorrect = true;
    } else if (showMemoryInput && captchaInput === memoryNumber) {
      isCorrect = true;
    }
    
    if (isCorrect) {
      onSolve(captchaInput);
      setCaptchaInput('');
    } else {
      alert('Неверный ответ! Попробуйте еще раз.');
      setCaptchaInput('');
      generateCaptcha();
    }
  };

  return (
    <div className="bg-[#f0f0f0] p-4 rounded-2xl mb-4 text-center">
      {captchaType === CaptchaType.ButtonColor && (
        <>
          <p className="text-lg font-semibold mb-3">Нажмите на кнопку, когда она станет зеленой!</p>
          <button
            onClick={handleButtonClick}
            className={`w-32 h-32 rounded-full text-white font-bold text-xl transition-colors duration-300 ${
              buttonColor === 'green' ? 'bg-green-500' : 'bg-red-500'
            }`}
          >
            {buttonColor === 'green' ? 'НАЖМИ!' : 'ЖДИ...'}
          </button>
        </>
      )}
      
      {captchaType === CaptchaType.Text && captchaCode && (
        <>
          <p className="text-lg font-semibold mb-3">Введите только заглавные буквы:</p>
          <div className="text-2xl font-bold mb-3 tracking-wider">{captchaCode}</div>
          <input
            type="text"
            value={captchaInput}
            onChange={(e) => setCaptchaInput(e.target.value)}
            placeholder="Введите текст"
            className="w-full p-3 rounded-xl border text-center text-lg"
          />
          <button
            onClick={handleSubmit}
            className="mt-3 px-6 py-2 bg-[#424242] text-white rounded-2xl font-bold"
          >
            Отправить
          </button>
        </>
      )}
      
      {captchaType === CaptchaType.Math && mathQuestion && (
        <>
          <p className="text-lg font-semibold mb-3">Введите правильный ответ:</p>
          <div className="text-2xl font-bold mb-3">{mathQuestion}</div>
          <input
            type="number"
            value={captchaInput}
            onChange={(e) => setCaptchaInput(e.target.value)}
            placeholder="Введите ответ"
            className="w-full p-3 rounded-xl border text-center text-lg"
          />
          <button
            onClick={handleSubmit}
            className="mt-3 px-6 py-2 bg-[#424242] text-white rounded-2xl font-bold"
          >
            Отправить
          </button>
        </>
      )}
      
      {captchaType === CaptchaType.Memory && (
        <>
          <p className="text-lg font-semibold mb-3">Запомни следующее число:</p>
          {memoryNumber && !showMemoryInput ? (
            <div className="text-4xl font-bold mb-3">{memoryNumber}</div>
          ) : (
            <>
              <input
                type="number"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                placeholder="Введите число"
                className="w-full p-3 rounded-xl border text-center text-lg"
              />
              <button
                onClick={handleSubmit}
                className="mt-3 px-6 py-2 bg-[#424242] text-white rounded-2xl font-bold"
              >
                Отправить
              </button>
            </>
          )}
        </>
      )}
      
      {onCancel && (
        <button
          onClick={onCancel}
          className="mt-3 px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
        >
          Отмена
        </button>
      )}
    </div>
  );
};

