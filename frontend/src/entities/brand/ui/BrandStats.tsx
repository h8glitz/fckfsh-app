import React from 'react';
import { BrandStats as BrandStatsType } from '../model/types';

interface BrandStatsProps {
  stats: BrandStatsType;
  className?: string;
}

export const BrandStats: React.FC<BrandStatsProps> = ({ stats, className = '' }) => {
  const formatGrowthRate = (rate: number): string => {
    const sign = rate >= 0 ? '+' : '';
    return `${sign}${rate.toFixed(1)}%`;
  };

  const statItems = [
    {
      label: 'Всего участников',
      value: stats.totalMembers,
      icon: '👥',
    },
    {
      label: 'Активных',
      value: stats.activeMembers,
      icon: '✨',
    },
    {
      label: 'Предметов',
      value: stats.totalItems,
      icon: '📦',
    },
    {
      label: 'Событий',
      value: stats.totalEvents,
      icon: '📅',
    },
  ];

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <h3 className="text-lg font-semibold mb-4">Статистика бренда</h3>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        {statItems.map((item, index) => (
          <div key={index} className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-1">{item.icon}</div>
            <div className="text-2xl font-bold text-gray-800">{item.value}</div>
            <div className="text-xs text-gray-600">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="border-t pt-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Рост за месяц</span>
          <span className={`text-lg font-semibold ${
            stats.growthRate >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {formatGrowthRate(stats.growthRate)}
          </span>
        </div>
        <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-500 ${
              stats.growthRate >= 0 ? 'bg-green-500' : 'bg-red-500'
            }`}
            style={{ width: `${Math.min(Math.abs(stats.growthRate), 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
};