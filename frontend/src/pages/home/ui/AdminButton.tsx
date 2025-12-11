import React from 'react';

interface AdminButtonProps {
  role: string;
  onClick: () => void;
}

export const AdminButton: React.FC<AdminButtonProps> = ({ role, onClick }) => {
  const getRoleLabel = () => {
    switch (role) {
      case 'admin':
        return 'Admin';
      case 'moderator':
        return 'Moderator';
      case 'editor':
        return 'Editor';
      default:
        return '';
    }
  };

  return (
    <div className="absolute top-1/2 left-md transform -translate-y-1/2 z-10">
      <div className="flex flex-col items-center cursor-pointer" onClick={onClick}>
        <div className="w-[48px] h-[48px] bg-brand-error rounded-full flex justify-center items-center shadow-medium">
          <img src="/icons/brand-invite.svg" alt="Admin" className="w-[24px] h-[24px] text-text-inverse" />
        </div>
        <span className="mt-xs text-neutral-600 text-xs font-gill-bold px-sm font-bold rounded-full">
          {getRoleLabel()}
        </span>
      </div>
    </div>
  );
};
