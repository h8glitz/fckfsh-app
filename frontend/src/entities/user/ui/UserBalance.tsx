import React from 'react';
import { UserBalance } from '../model/types';

interface UserBalanceProps {
  balance: UserBalance;
  onRefresh?: () => void;
  className?: string;
}

export const UserBalanceComponent: React.FC<UserBalanceProps> = ({
  balance,
  onRefresh,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {balance.isLoading && (
        <div className="absolute -top-4 right-0 text-xs text-gray-500 animate-pulse">
          Обновление...
        </div>
      )}
      
      {/* Баланс донат-монет (сапфиры) */}
      <div
        className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative cursor-pointer"
        onClick={onRefresh}
      >
        <img className="money-icon w-8 h-5" src="/icons/saphire.svg" alt="Saphire" />
        <span className="text-xl font-bold text-[#d1d1d1]">{balance.donate_coins}</span>
      </div>
      
      {/* Баланс обычных монет (глэмы) */}
      <div
        className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative cursor-pointer"
        onClick={onRefresh}
      >
        <img className="money-icon w-7 h-5" src="/icons/glam.svg" alt="Money" />
        <span className="text-xl font-bold text-[#d1d1d1]">{balance.coins}</span>
      </div>
    </div>
  );
};