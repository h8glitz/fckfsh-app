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
  onTouchEnd
}) => (
  <div 
    className="flex flex-col items-center text-black text-sm"
    onClick={onClick}
    onMouseDown={onMouseDown}
    onMouseUp={onMouseUp}
    onTouchStart={onTouchStart}
    onTouchEnd={onTouchEnd}
  >
    <div className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md ${!fillCircle ? 'p-2' : ''}`}>
      <img src={icon} alt={label} className={`${fillCircle ? 'w-14 h-14' : 'w-10 h-10'}`} />
    </div>
    <span className="mt-1 text-white text-xs">{label}</span>
  </div>
);