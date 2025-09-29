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
    <div className="absolute top-1/2 left-4 transform -translate-y-1/2 z-10">
      <div
        className="flex flex-col items-center cursor-pointer"
        onClick={onClick}
      >
        <div className="w-12 h-12 bg-red-600 rounded-full flex justify-center items-center shadow-md">
          <img src="/icons/brand-invite.svg" alt="Admin" className="w-6 h-6 text-white" />
        </div>
        <span className="mt-1 text-[#515151] text-[12px] font-gill-bold px-2 font-bold rounded-full">
          {getRoleLabel()}
        </span>
      </div>
    </div>
  );
};