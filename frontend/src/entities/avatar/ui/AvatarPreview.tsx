import React, { useMemo } from 'react';
import { Avatar, AvatarCustomization } from '../model/types';

interface AvatarPreviewProps {
  avatar?: Avatar;
  customization?: AvatarCustomization;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  showLevel?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
}

export const AvatarPreview: React.FC<AvatarPreviewProps> = ({ 
  avatar,
  customization,
  size = 'md',
  showName = false,
  showLevel = false,
  interactive = false,
  onClick,
  className = ''
}) => {
  const sizeStyles = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
    xl: 'w-48 h-48'
  };

  // Используем либо переданную кастомизацию, либо из аватара
  const currentCustomization = customization || avatar?.customization;

  // Генерация слоев аватара
  const avatarLayers = useMemo(() => {
    if (!currentCustomization) return null;

    // Порядок отрисовки слоев (снизу вверх)
    const layers = [
      { type: 'background', id: currentCustomization.backgroundId },
      { type: 'body', id: currentCustomization.bodyId },
      { type: 'bottom', id: currentCustomization.bottomId },
      { type: 'top', id: currentCustomization.topId },
      { type: 'face', id: currentCustomization.faceId, color: currentCustomization.skinColor },
      { type: 'eyes', id: currentCustomization.eyesId, color: currentCustomization.eyeColor },
      { type: 'eyebrows', id: currentCustomization.eyebrowsId, color: currentCustomization.eyebrowsColor },
      { type: 'nose', id: currentCustomization.noseId },
      { type: 'mouth', id: currentCustomization.mouthId },
      { type: 'hair', id: currentCustomization.hairId, color: currentCustomization.hairColor },
      { type: 'shoes', id: currentCustomization.shoesId },
      ...(currentCustomization.accessoryIds?.map(id => ({ type: 'accessory', id })) || [])
    ];

    return layers.filter(layer => layer.id);
  }, [currentCustomization]);

  const containerClasses = `
    relative overflow-hidden rounded-lg bg-gray-100
    ${sizeStyles[size]}
    ${interactive ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}
    ${className}
  `;

  return (
    <div className="inline-block">
      <div 
        className={containerClasses}
        onClick={interactive ? onClick : undefined}
      >
        {avatarLayers ? (
          <div className="relative w-full h-full">
            {avatarLayers.map((layer, index) => (
              <div
                key={`${layer.type}-${layer.id}-${index}`}
                className="absolute inset-0"
                style={{
                  backgroundImage: `url(/api/avatar/items/${layer.id}/image)`,
                  backgroundSize: 'contain',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  // Применяем цвет через CSS фильтры для определенных слоев
                  ...(layer.color ? {
                    filter: `hue-rotate(${getHueRotation(layer.color)}deg)`
                  } : {})
                }}
              />
            ))}
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <img
              src="/icons/avatar.svg"
              alt="Default avatar"
              className="w-1/2 h-1/2 opacity-50"
            />
          </div>
        )}

        {/* Overlay для интерактивности */}
        {interactive && (
          <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-opacity" />
        )}
      </div>

      {/* Имя аватара */}
      {showName && avatar && (
        <p className="text-center mt-1 text-sm font-medium text-gray-900 truncate">
          {avatar.name}
        </p>
      )}

      {/* Уровень (если есть) */}
      {showLevel && avatar && (
        <p className="text-center text-xs text-gray-500">
          Уровень {/* Здесь должен быть уровень пользователя */}
        </p>
      )}
    </div>
  );
};

// Вспомогательная функция для преобразования hex цвета в hue rotation
function getHueRotation(hexColor: string): number {
  // Простая реализация - в реальности нужна более сложная логика
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  // Конвертируем RGB в HSL и возвращаем hue
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const d = max - min;
  
  let h = 0;
  if (d !== 0) {
    if (max === r / 255) {
      h = ((g - b) / 255 / d + (g < b ? 6 : 0)) / 6;
    } else if (max === g / 255) {
      h = ((b - r) / 255 / d + 2) / 6;
    } else {
      h = ((r - g) / 255 / d + 4) / 6;
    }
  }
  
  return h * 360;
}