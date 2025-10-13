/**
 * MiniGamesPage Component
 * 
 * Page for brand mini-games
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';

export const MiniGamesPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#e2e2e2] p-4">
      <div className="mb-4">
        <button onClick={() => navigate(-1)} className="p-2">
          <img src="/icons/back.svg" alt="Назад" className="w-6 h-6" />
        </button>
      </div>
      <h1 className="text-2xl font-bold mb-4">Мини-игры бренда</h1>
      <div className="bg-white p-6 rounded-lg text-center">
        <p className="text-gray-600">Скоро здесь появятся мини-игры для бренда!</p>
      </div>
    </div>
  );
};

