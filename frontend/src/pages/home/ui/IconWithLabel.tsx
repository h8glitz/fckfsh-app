import React from 'react';

interface IconWithLabelProps {
  label: string;
  icon: string;
  fillCircle?: boolean;
  onClick?: () => void;
  onMouseDown?: () => void;
  onMouseUp?: () => void;
  onTouchStart?: () => void;
  onTouchEnd?: () => void;
}

export const IconWithLabel: React.FC<IconWithLabelProps> = ({
  label,
  icon,
  fillCircle = false,
  onClick,
  onMouseDown,
  onMouseUp,
  onTouchStart,
  onTouchEnd,
}) => (
  <div
    className="flex flex-col items-center text-neutral-900 text-sm"
    onClick={onClick}
    onMouseDown={onMouseDown}
    onMouseUp={onMouseUp}
    onTouchStart={onTouchStart}
    onTouchEnd={onTouchEnd}
  >
    <div
      className={`w-[56px] h-[56px] bg-neutral-900 rounded-full flex justify-center items-center shadow-medium ${!fillCircle ? 'p-sm' : ''}`}
    >
      <img src={icon} alt={label} className={`${fillCircle ? 'w-[56px] h-[56px]' : 'w-[40px] h-[40px]'}`} />
    </div>
    <span className="mt-xs text-text-inverse text-xs">{label}</span>
  </div>
);
