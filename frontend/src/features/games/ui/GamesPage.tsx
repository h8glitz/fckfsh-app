import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GameCard, gameModel } from '@/entities/game';
import { useAuth } from '@/features/auth';
import { useGameStats } from '../model/useGameStats';
import { LoadingScreen } from '@/shared/ui';

export const GamesPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { stats, loading } = useGameStats();

  const games = gameModel.getAllGames();

  const handleGameClick = (gameId: string) => {
    // Переходим к игре
    navigate(`/${gameId}`);
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-14">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Заголовок */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold mb-2">Мини-игры</h1>
          <p className="text-gray-600">Играйте и зарабатывайте монеты!</p>
        </div>

        {/* Общая статистика */}
        {stats && (
          <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
            <h2 className="text-lg font-semibold mb-3">Ваша статистика</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-blue-600">{stats.totalGamesPlayed}</p>
                <p className="text-sm text-gray-600">Игр сыграно</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{stats.totalWins}</p>
                <p className="text-sm text-gray-600">Побед</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-600">{stats.winRate.toFixed(1)}%</p>
                <p className="text-sm text-gray-600">Процент побед</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">{stats.totalEarned}</p>
                <p className="text-sm text-gray-600">Монет заработано</p>
              </div>
            </div>
          </div>
        )}

        {/* Список игр */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {games.map(game => (
            <GameCard
              key={game.id}
              game={game}
              onClick={() => handleGameClick(game.id)}
            />
          ))}
        </div>

        {/* Таблица лидеров */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-4">
          <h2 className="text-lg font-semibold mb-4">Лучшие игроки</h2>
          <div className="text-center text-gray-500">
            <p>Таблица лидеров скоро появится!</p>
          </div>
        </div>
      </div>
    </div>
  );
};