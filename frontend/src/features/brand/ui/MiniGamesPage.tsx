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
    <div className="min-h-screen bg-ui-page-bg p-4">
      <div className="mb-4">
      </div>
      <h1 className="text-2xl font-bold mb-4">Мини-игры бренда</h1>
      <div className="bg-bg-surface p-6 rounded-lg text-center">
        <p className="text-text-subtle">Скоро здесь появятся мини-игры для бренда!</p>
      </div>
    </div>
  );
};
