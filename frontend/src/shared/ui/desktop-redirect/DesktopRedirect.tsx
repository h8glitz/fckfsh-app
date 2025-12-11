import React from 'react';
import { DesktopRedirectProps } from './types';

export const DesktopRedirect: React.FC<DesktopRedirectProps> = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-bg-primary text-text-inverse p-4">
      <img src="/icons/LoadingLogo.svg" alt="FCK FSH Logo" className="w-48 mb-10" />

      <div className="flex items-center mb-4">
        <img src="/icons/symbolRedirect.svg" alt="Warning" className="w-8 h-8 mr-3" />
        <div>
          <p className="text-lg font-gill-bold">Не удалось запустить игру.</p>
          <p className="text-sm text-text-muted font-gill-semibold">
            К сожалению, не поддерживается на вашем устройстве.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center">
        <img src="/icons/qrdesktop.svg" alt="QR Code" className="w-48 h-48" />
        <p className="mt-2 text-text-muted font-gill-light">@fckfshbot</p>
      </div>
    </div>
  );
};
