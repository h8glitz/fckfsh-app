/**
 * HomePage with Cache Integration (EXAMPLE)
 * 
 * Demonstrates cache integration for 3D scene and avatar.
 * 
 * ⚠️ This is an EXAMPLE - adapt to your actual HomePage structure
 * 
 * @see specs/008-app-state-caching/plan.md - Page Integration
 */

import React, { useEffect, useRef } from 'react';
import { useCached3DModel } from '@/entities/item/model/useCached3DModel';
import { useCachedUser } from '@/entities/user/model/useCachedUser';
import { SkeletonAvatar } from '@/shared/ui/Skeleton/SkeletonAvatar';
import { saveSceneState, loadCachedScene } from '../lib/scene-cache';
import type * as BABYLON from '@babylonjs/core';

/**
 * HomePage Component with Cache Integration
 * 
 * Features:
 * - Cached user profile
 * - Cached 3D scene state (camera, lighting, avatar pose)
 * - Cached 3D models (GLB files)
 * - Instant restoration on mount
 */
export function HomePage() {
  const sceneRef = useRef<BABYLON.Scene | null>(null);
  const { data: user, isLoading: userLoading } = useCachedUser('current');
  
  // Example: Load cached 3D model for specific item
  const { modelUrl: shirtModelUrl, isLoading: shirtLoading } = useCached3DModel('shirt-123');
  
  useEffect(() => {
    if (!sceneRef.current) return;

    // 1. Try to restore scene from cache
    loadCachedScene(sceneRef.current).then((restored) => {
      if (restored) {
        console.log('✅ Scene restored from cache (<200ms)');
      } else {
        console.log('ℹ️ No cached scene, loading defaults');
      }
    });

    // 2. Save scene state on unmount (or avatar change)
    return () => {
      if (sceneRef.current) {
        saveSceneState(sceneRef.current);
      }
    };
  }, []);

  if (userLoading) {
    return <SkeletonAvatar size="lg" />;
  }

  return (
    <div className="home-page">
      <h1>Welcome, {user?.name}</h1>
      
      {/* 3D Avatar Scene (Babylon.js) */}
      <div className="avatar-container">
        {shirtLoading ? (
          <SkeletonAvatar size="lg" />
        ) : (
          <BabylonScene
            ref={sceneRef}
            modelUrl={shirtModelUrl}
          />
        )}
      </div>
      
      {/* Avatar Controls */}
      <div className="avatar-controls">
        <button onClick={() => {
          // Change item → cache automatically updates
        }}>
          Change Outfit
        </button>
      </div>
    </div>
  );
}

/**
 * Babylon Scene Component (Placeholder)
 * 
 * Replace with your actual Babylon.js scene component.
 */
function BabylonScene({ modelUrl, ref }: any) {
  return <div ref={ref}>Babylon.js Scene (modelUrl: {modelUrl})</div>;
}


 * HomePage with Cache Integration (EXAMPLE)
 * 
 * Demonstrates cache integration for 3D scene and avatar.
 * 
 * ⚠️ This is an EXAMPLE - adapt to your actual HomePage structure
 * 
 * @see specs/008-app-state-caching/plan.md - Page Integration
 */

import React, { useEffect, useRef } from 'react';
import { useCached3DModel } from '@/entities/item/model/useCached3DModel';
import { useCachedUser } from '@/entities/user/model/useCachedUser';
import { SkeletonAvatar } from '@/shared/ui/Skeleton/SkeletonAvatar';
import { saveSceneState, loadCachedScene } from '../lib/scene-cache';
import type * as BABYLON from '@babylonjs/core';

/**
 * HomePage Component with Cache Integration
 * 
 * Features:
 * - Cached user profile
 * - Cached 3D scene state (camera, lighting, avatar pose)
 * - Cached 3D models (GLB files)
 * - Instant restoration on mount
 */
export function HomePage() {
  const sceneRef = useRef<BABYLON.Scene | null>(null);
  const { data: user, isLoading: userLoading } = useCachedUser('current');
  
  // Example: Load cached 3D model for specific item
  const { modelUrl: shirtModelUrl, isLoading: shirtLoading } = useCached3DModel('shirt-123');
  
  useEffect(() => {
    if (!sceneRef.current) return;

    // 1. Try to restore scene from cache
    loadCachedScene(sceneRef.current).then((restored) => {
      if (restored) {
        console.log('✅ Scene restored from cache (<200ms)');
      } else {
        console.log('ℹ️ No cached scene, loading defaults');
      }
    });

    // 2. Save scene state on unmount (or avatar change)
    return () => {
      if (sceneRef.current) {
        saveSceneState(sceneRef.current);
      }
    };
  }, []);

  if (userLoading) {
    return <SkeletonAvatar size="lg" />;
  }

  return (
    <div className="home-page">
      <h1>Welcome, {user?.name}</h1>
      
      {/* 3D Avatar Scene (Babylon.js) */}
      <div className="avatar-container">
        {shirtLoading ? (
          <SkeletonAvatar size="lg" />
        ) : (
          <BabylonScene
            ref={sceneRef}
            modelUrl={shirtModelUrl}
          />
        )}
      </div>
      
      {/* Avatar Controls */}
      <div className="avatar-controls">
        <button onClick={() => {
          // Change item → cache automatically updates
        }}>
          Change Outfit
        </button>
      </div>
    </div>
  );
}

/**
 * Babylon Scene Component (Placeholder)
 * 
 * Replace with your actual Babylon.js scene component.
 */
function BabylonScene({ modelUrl, ref }: any) {
  return <div ref={ref}>Babylon.js Scene (modelUrl: {modelUrl})</div>;
}




























