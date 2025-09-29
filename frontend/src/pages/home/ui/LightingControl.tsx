import React from 'react';
import * as BABYLON from '@babylonjs/core';

interface LightingControlProps {
  hemisphericLight: BABYLON.HemisphericLight | null;
  pointLight: BABYLON.PointLight | null;
  updateLightSettings: (key: string, value: number | string) => void;
}

export const LightingControl: React.FC<LightingControlProps> = ({
  hemisphericLight,
  pointLight,
  updateLightSettings
}) => {
  if (!hemisphericLight || !pointLight) {
    return null;
  }

  return (
    <div className="lighting-controls p-4 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-bold mb-4">Настройки освещения</h3>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Основной свет: {hemisphericLight.intensity}
        </label>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={hemisphericLight.intensity}
          onChange={(e) => updateLightSettings('hemisphericIntensity', parseFloat(e.target.value))}
          className="w-full"
        />
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Точечный свет: {pointLight.intensity}
        </label>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={pointLight.intensity}
          onChange={(e) => updateLightSettings('pointIntensity', parseFloat(e.target.value))}
          className="w-full"
        />
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Высота света: {pointLight.position.y}
        </label>
        <input
          type="range"
          min="0"
          max="10"
          step="0.5"
          value={pointLight.position.y}
          onChange={(e) => updateLightSettings('pointPositionY', parseFloat(e.target.value))}
          className="w-full"
        />
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Цвет окружения:
        </label>
        <input
          type="color"
          value={hemisphericLight.diffuse.toHexString()}
          onChange={(e) => updateLightSettings('ambientColor', e.target.value)}
          className="w-full h-10"
        />
      </div>
    </div>
  );
};