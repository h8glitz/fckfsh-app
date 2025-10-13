import React, { useEffect, useRef, useState } from 'react';
import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import { Item } from '../model/types';
import { itemModel } from '../model/item';

interface Item3DViewerProps {
  item: Item;
  width?: number;
  height?: number;
  autoRotate?: boolean;
  className?: string;
}

export const Item3DViewer: React.FC<Item3DViewerProps> = ({ 
  item,
  width = 400,
  height = 400,
  autoRotate = true,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<BABYLON.Engine | null>(null);
  const sceneRef = useRef<BABYLON.Scene | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const modelUrl = itemModel.getModelUrl(item);
    if (!modelUrl || !canvasRef.current) {
      setError('3D модель недоступна');
      setLoading(false);
      return;
    }

    // Инициализация Babylon.js
    const engine = new BABYLON.Engine(canvasRef.current, true);
    engineRef.current = engine;

    const scene = new BABYLON.Scene(engine);
    sceneRef.current = scene;

    // Настройка камеры
    const camera = new BABYLON.ArcRotateCamera(
      'camera',
      Math.PI / 2,
      Math.PI / 3,
      5,
      BABYLON.Vector3.Zero(),
      scene
    );
    camera.attachControl(canvasRef.current, true);
    camera.wheelPrecision = 50;
    camera.lowerRadiusLimit = 2;
    camera.upperRadiusLimit = 10;

    // Настройка освещения
    const light1 = new BABYLON.HemisphericLight(
      'light1',
      new BABYLON.Vector3(0, 1, 0),
      scene
    );
    light1.intensity = 0.7;

    const light2 = new BABYLON.DirectionalLight(
      'light2',
      new BABYLON.Vector3(-1, -2, -1),
      scene
    );
    light2.position = new BABYLON.Vector3(2, 4, 2);
    light2.intensity = 0.5;

    // Загрузка модели
    BABYLON.SceneLoader.LoadAssetContainer(
      '',
      modelUrl,
      scene,
      (container) => {
        container.addAllToScene();

        // Центрирование и масштабирование модели
        const meshes = container.meshes;
        if (meshes.length > 0) {
          // Вычисление границ
          let minX = Infinity, minY = Infinity, minZ = Infinity;
          let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

          meshes.forEach(mesh => {
            const bounds = mesh.getBoundingInfo();
            const min = bounds.boundingBox.minimumWorld;
            const max = bounds.boundingBox.maximumWorld;

            minX = Math.min(minX, min.x);
            minY = Math.min(minY, min.y);
            minZ = Math.min(minZ, min.z);
            maxX = Math.max(maxX, max.x);
            maxY = Math.max(maxY, max.y);
            maxZ = Math.max(maxZ, max.z);
          });

          // Центрирование
          const centerX = (minX + maxX) / 2;
          const centerY = (minY + maxY) / 2;
          const centerZ = (minZ + maxZ) / 2;

          meshes.forEach(mesh => {
            mesh.position.x -= centerX;
            mesh.position.y -= centerY;
            mesh.position.z -= centerZ;
          });

          // Масштабирование
          const size = Math.max(maxX - minX, maxY - minY, maxZ - minZ);
          const scale = 3 / size;
          meshes.forEach(mesh => {
            mesh.scaling = new BABYLON.Vector3(scale, scale, scale);
          });

          // Автоповорот
          if (autoRotate) {
            scene.registerBeforeRender(() => {
              meshes.forEach(mesh => {
                mesh.rotation.y += 0.01;
              });
            });
          }
        }

        setLoading(false);
      },
      null,
      (scene, message) => {
        console.error('Error loading model:', message);
        setError('Ошибка загрузки модели');
        setLoading(false);
      }
    );

    // Настройка фона
    scene.clearColor = new BABYLON.Color4(0.98, 0.98, 0.98, 1);

    // Запуск рендеринга
    engine.runRenderLoop(() => {
      scene.render();
    });

    // Обработка изменения размера
    const handleResize = () => {
      engine.resize();
    };
    window.addEventListener('resize', handleResize);

    // Очистка при размонтировании
    return () => {
      window.removeEventListener('resize', handleResize);
      scene.dispose();
      engine.dispose();
    };
  }, [item, autoRotate]);

  if (error) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-100 rounded-lg ${className}`}
        style={{ width, height }}
      >
        <div className="text-center">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <p className="text-sm text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative bg-gray-100 rounded-lg overflow-hidden ${className}`} style={{ width, height }}>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Загрузка 3D модели...</p>
          </div>
        </div>
      )}
      <canvas 
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full h-full"
      />
    </div>
  );
};