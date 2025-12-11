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
          className="bg-bg-surface rounded-full p-3 pr-4 flex items-center justify-between shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-bg-muted overflow-hidden border-2 border-border-default">
              {member.user?.avatar ? (
                <img
                  src={member.user.avatar}
                  alt={member.user?.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-text-hint font-gill-bold text-lg">
                  {member.user?.username?.charAt(0) || '?'}
                </div>
              )}
            </div>
            <div>
              <div className="font-gill-bold text-[18px] text-text-secondary">
                {member.user?.username || 'Unknown'}
                {currentUserId === member.userId && (
                  <span className="text-[14px] text-[#888] ml-2">(Вы)</span>
                )}
              </div>
              <div className="text-[14px] text-text-muted font-gill-light">{member.role}</div>
            </div>
          </div>
          {currentUserId !== member.userId && onRemove && (
            <button
              onClick={() => onRemove(member.id)}
              className="text-brand-error text-[14px] font-gill-semibold px-3 py-1 hover:bg-admin-error-warning-bg rounded-full transition"
            >
              Удалить
            </button>
          )}
        </div>
      ))}
    </div>
  );
};
