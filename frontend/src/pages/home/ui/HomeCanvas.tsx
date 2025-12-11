import React, { forwardRef } from 'react';

export const HomeCanvas = forwardRef<HTMLCanvasElement>((props, ref) => {
  return (
    <div className="center-content absolute inset-0 w-full h-full z-0">
      <div className="character-container w-full h-full">
        <div id="avatar-3d-container" className="w-full h-full relative">
          <canvas 
            ref={ref} 
            className="w-full h-full block" 
            style={{ touchAction: 'none' }}
          />
        </div>
      </div>
    </div>
  );
});

HomeCanvas.displayName = 'HomeCanvas';
