import React from 'react';
import { ShowParticipant } from '../model/types';

interface ShowParticipantCardProps {
  participant: ShowParticipant;
  showTotalStages: number;
  rank?: number;
  onClick?: (participant: ShowParticipant) => void;
  className?: string;
}

export const ShowParticipantCard: React.FC<ShowParticipantCardProps> = ({ 
  participant, 
  showTotalStages,
  rank,
  onClick, 
  className = '' 
}) => {
  const progressPercentage = (participant.completedStages / showTotalStages) * 100;
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Сегодня';
    if (diffDays === 1) return 'Вчера';
    if (diffDays < 7) return `${diffDays} дн. назад`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} нед. назад`;
    
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  };

  const getRankDisplay = () => {
    if (!rank) return null;
    
    if (rank === 1) {
      return (
        <div className="absolute top-2 right-2">
          <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-md">
            <svg className="w-5 h-5 text-yellow-900" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
        </div>
      );
    }
    
    if (rank === 2) {
      return (
        <div className="absolute top-2 right-2">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center shadow-md">
            <span className="text-sm font-bold text-gray-700">2</span>
          </div>
        </div>
      );
    }
    
    if (rank === 3) {
      return (
        <div className="absolute top-2 right-2">
          <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center shadow-md">
            <span className="text-sm font-bold text-orange-900">3</span>
          </div>
        </div>
      );
    }
    
    return (
      <div className="absolute top-2 right-2">
        <span className="text-lg font-semibold text-gray-500">#{rank}</span>
      </div>
    );
  };

  return (
    <div 
      className={`relative bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer p-4 ${className}`}
      onClick={() => onClick?.(participant)}
    >
      {getRankDisplay()}
      
      {/* Информация об участнике */}
      <div className="flex items-start space-x-3 mb-3">
        {participant.userAvatar ? (
          <img
            src={participant.userAvatar}
            alt={participant.userName}
            className="w-12 h-12 rounded-full object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
            <span className="text-gray-600 font-medium text-lg">
              {participant.userName?.charAt(0).toUpperCase() || '?'}
            </span>
          </div>
        )}
        
        <div className="flex-1">
          <h4 className="text-base font-semibold text-gray-900">
            {participant.userName || `Участник #${participant.userId}`}
          </h4>
          <p className="text-sm text-gray-500">
            Присоединился {formatDate(participant.joinedAt)}
          </p>
        </div>
      </div>

      {/* Статистика */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Текущий этап:</span>
          <span className="font-medium">{participant.currentStage} из {showTotalStages}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Всего очков:</span>
          <span className="font-medium text-blue-600">{participant.totalScore}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Пройдено этапов:</span>
          <span className="font-medium">{participant.completedStages}</span>
        </div>
      </div>

      {/* Прогресс */}
      <div>
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span>Прогресс</span>
          <span>{Math.round(progressPercentage)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              participant.isFinished ? 'bg-green-600' : 'bg-blue-600'
            }`}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Статус завершения */}
      {participant.isFinished && (
        <div className="mt-3 text-center">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Завершил показ
          </span>
        </div>
      )}
    </div>
  );
};