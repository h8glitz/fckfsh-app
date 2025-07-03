import React, { useEffect, useState, useRef } from 'react';
import * as BABYLON from '@babylonjs/core';
import { useTranslation } from "../utils/i18n";

const LightingControl = ({ 
  hemisphericLight, 
  pointLight, 
  updateLightSettings,
  onClose
}) => {
  const { t } = useTranslation();
  const [hemIntensity, setHemIntensity] = useState(hemisphericLight?.intensity || 0.7);
  const [pointIntensity, setPointIntensity] = useState(pointLight?.intensity || 0.5);
  const [pointPositionY, setPointPositionY] = useState(pointLight?.position?.y || 5);
  const [ambientColor, setAmbientColor] = useState('#ffffff');
  
  // Состояния для перетаскивания
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const panelRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0 });
  
  // Обработчики перетаскивания
  const handleMouseDown = (e) => {
    if (e.target.closest('.drag-handle')) {
      setIsDragging(true);
      dragStartRef.current = { 
        x: e.clientX - position.x, 
        y: e.clientY - position.y 
      };
      e.preventDefault();
    }
  };
  
  const handleMouseMove = (e) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y
      });
    }
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  // Добавляем обработчики событий
  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);
  
  // Обработчик для сенсорных экранов
  const handleTouchMove = (e) => {
    if (isDragging && e.touches && e.touches[0]) {
      setPosition({
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y
      });
    }
  };
  
  // Начало перетаскивания для сенсорных экранов
  const handleTouchStart = (e) => {
    if (e.target.closest('.drag-handle') && e.touches && e.touches[0]) {
      setIsDragging(true);
      dragStartRef.current = { 
        x: e.touches[0].clientX - position.x, 
        y: e.touches[0].clientY - position.y 
      };
      e.preventDefault();
    }
  };

  // Обработчики изменения параметров
  const handleHemIntensityChange = (e) => {
    const value = parseFloat(e.target.value);
    setHemIntensity(value);
    if (hemisphericLight) {
      hemisphericLight.intensity = value;
      updateLightSettings('hemisphericIntensity', value);
    }
  };

  const handlePointIntensityChange = (e) => {
    const value = parseFloat(e.target.value);
    setPointIntensity(value);
    if (pointLight) {
      pointLight.intensity = value;
      updateLightSettings('pointIntensity', value);
    }
  };

  const handlePointPositionYChange = (e) => {
    const value = parseFloat(e.target.value);
    setPointPositionY(value);
    if (pointLight && pointLight.position) {
      pointLight.position.y = value;
      updateLightSettings('pointPositionY', value);
    }
  };

  const handleAmbientColorChange = (e) => {
    const color = e.target.value;
    setAmbientColor(color);
    if (hemisphericLight) {
      hemisphericLight.diffuse = BABYLON.Color3.FromHexString(color);
      updateLightSettings('ambientColor', color);
    }
  };

  return (
    <div 
      ref={panelRef}
      className="lighting-panel bg-black bg-opacity-80 p-4 rounded-lg max-w-xs shadow-lg"
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
        cursor: isDragging ? 'grabbing' : 'auto',
        position: 'relative'
      }}
    >
      {/* Заголовок с возможностью перетаскивания и кнопкой закрытия */}
      <div 
        className="flex justify-between items-center mb-3 drag-handle"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        style={{ cursor: 'grab' }}
      >
        <h3 className="text-white text-md font-bold">{t("lighting.title")}</h3>
        <button 
          onClick={onClose} 
          className="text-white text-xl w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center"
        >
          ×
        </button>
      </div>
      
      <div className="mb-3">
        <div className="flex justify-between">
          <label className="text-white text-sm">{t("lighting.mainLight")}</label>
          <span className="text-white text-xs">{hemIntensity.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min="0"
          max="3"
          step="0.1"
          value={hemIntensity}
          onChange={handleHemIntensityChange}
          className="w-full h-1 rounded-full appearance-none bg-gray-700 outline-none"
        />
      </div>
      
      <div className="mb-3">
        <div className="flex justify-between">
          <label className="text-white text-sm">{t("lighting.pointLight")}</label>
          <span className="text-white text-xs">{pointIntensity.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={pointIntensity}
          onChange={handlePointIntensityChange}
          className="w-full h-1 rounded-full appearance-none bg-gray-700 outline-none"
        />
      </div>
      
      <div className="mb-3">
        <div className="flex justify-between">
          <label className="text-white text-sm">{t("lighting.sourceHeight")}</label>
          <span className="text-white text-xs">{pointPositionY.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min="0"
          max="10"
          step="0.5"
          value={pointPositionY}
          onChange={handlePointPositionYChange}
          className="w-full h-1 rounded-full appearance-none bg-gray-700 outline-none"
        />
      </div>
      
      <div className="mb-1">
        <div className="flex justify-between items-center">
          <label className="text-white text-sm">{t("lighting.lightColor")}</label>
          <input
            type="color"
            value={ambientColor}
            onChange={handleAmbientColorChange}
            className="w-8 h-8 rounded-full border-0 overflow-hidden cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

export default LightingControl; 