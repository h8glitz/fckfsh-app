import React from 'react';
import { User } from '../model/types';

interface UserAvatarProps {
  user: User;
  size?: 'small' | 'medium' | 'large';
  showLevel?: boolean;
  className?: string;
}

const sizeClasses = {
  small: 'w-8 h-8',
  medium: 'w-12 h-12',
  large: 'w-20 h-20',
};

const levelSizeClasses = {
  small: 'w-4 h-4 text-xs',
  medium: 'w-6 h-6 text-sm', 
  large: 'w-7 h-7 text-xs',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  size = 'medium',
  showLevel = false,
  className = '',
}) => {
  const displayAvatar = user.photoUrl || "/icons/avatar.svg";
  
  return (
    <div className={`relative inline-block ${className}`}>
      <img
        src={displayAvatar}
        alt={`${user.username} avatar`}
        className={`${sizeClasses[size]} rounded-full border-2 border-[#111] shadow-lg`}
      />
      {showLevel && (
        <div className={`
          ${levelSizeClasses[size]}
          absolute -bottom-1 -right-1
          bg-black rounded-full 
          flex items-center justify-center 
          text-white font-bold
          border border-gray-300
        `}>
          {user.level}
        </div>
      )}
    </div>
  );
};