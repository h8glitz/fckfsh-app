import React from 'react';
import { useAuth } from '@/features/auth';
import { UserAvatar, UserBalanceComponent, userModel } from '@/entities/user';
import { Button } from '@/shared/ui';

export interface HeaderProps {
  onSettingsClick?: () => void;
  onBalanceRefresh?: () => void;
  showSettings?: boolean;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onSettingsClick,
  onBalanceRefresh,
  showSettings = true,
  className = '',
}) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleBalanceRefresh = async () => {
    onBalanceRefresh?.();
  };

  return (
    <header className={`
      top-bar w-full fixed top-0 left-0 
      flex justify-between items-center 
      p-[70px_20px] box-border z-10
      ${className}
    `}>
      {/* Left section - User info */}
      <div className="left-section flex items-center">
        <div className="avatar-wrapper relative grid transform translate-y-5 items-center justify-center">
          <UserAvatar 
            user={user} 
            size="large" 
            showLevel 
          />
          
          <span className="username-pill absolute -bottom-[30px] left-1/2 transform -translate-x-1/2 bg-[#797979] text-black text-base px-2 py-0.5 rounded-xl shadow-sm">
            @{userModel.getDisplayName()}
          </span>
        </div>
      </div>

      {/* Right section - Balance and settings */}
      <div className="right-section flex items-center gap-2.5">
        <UserBalanceComponent 
          balance={userModel.getBalance()}
          onRefresh={handleBalanceRefresh}
        />
        
        {showSettings && (
          <Button
            variant="primary"
            size="medium"
            onClick={onSettingsClick}
            className="w-12 h-12 !rounded-full p-0 translate-y-1"
          >
            <img 
              src="/icons/settings.svg" 
              alt="Settings" 
              className="w-[70%] h-[70%]" 
            />
          </Button>
        )}
      </div>
    </header>
  );
};