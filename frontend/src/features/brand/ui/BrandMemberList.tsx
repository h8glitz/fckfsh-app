/**
 * BrandMemberList Component
 * 
 * Display list of brand members
 */

import React from 'react';
import type { BrandMember } from '../model/types';

interface BrandMemberListProps {
  members: BrandMember[];
  currentUserId?: number;
  onRemove?: (memberId: number) => void;
  onUpdateRole?: (memberId: number, role: string) => void;
}

export const BrandMemberList: React.FC<BrandMemberListProps> = ({
  members,
  currentUserId,
  onRemove,
  onUpdateRole,
}) => {
  return (
    <div className="w-full space-y-3">
      {members.map((member) => (
        <div
          key={member.id}
          className="bg-white rounded-full p-3 pr-4 flex items-center justify-between shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#ddd] overflow-hidden border-2 border-[#333]">
              {member.user?.avatar ? (
                <img
                  src={member.user.avatar}
                  alt={member.user?.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#555] font-gill-bold text-lg">
                  {member.user?.username?.charAt(0) || '?'}
                </div>
              )}
            </div>
            <div>
              <div className="font-gill-bold text-[18px] text-[#4a4a4a]">
                {member.user?.username || 'Unknown'}
                {currentUserId === member.userId && (
                  <span className="text-[14px] text-[#888] ml-2">(Вы)</span>
                )}
              </div>
              <div className="text-[14px] text-[#666] font-gill-light">{member.role}</div>
            </div>
          </div>
          {currentUserId !== member.userId && onRemove && (
            <button
              onClick={() => onRemove(member.id)}
              className="text-[#f44336] text-[14px] font-gill-semibold px-3 py-1 hover:bg-red-50 rounded-full transition"
            >
              Удалить
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

