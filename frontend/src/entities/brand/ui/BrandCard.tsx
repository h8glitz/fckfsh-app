import React from 'react';
import { Brand } from '../model/types';
import { brandModel } from '../model/brand';

interface BrandCardProps {
  brand: Brand;
  onClick?: () => void;
  className?: string;
}

export const BrandCard: React.FC<BrandCardProps> = ({ brand, onClick, className = '' }) => {
  const logoUrl = brandModel.getLogoUrl(brand);
  const memberCount = brandModel.getMemberCountText(brand);
  const status = brandModel.getStatusText(brand);

  return (
    <div 
      className={`bg-white rounded-lg shadow-md p-4 cursor-pointer hover:shadow-lg transition-shadow ${className}`}
      onClick={onClick}
    >
      <div className="flex items-start space-x-4">
        <img 
          src={logoUrl} 
          alt={brand.name}
          className="w-16 h-16 rounded-lg object-cover"
        />
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800">
            {brandModel.getDisplayName(brand)}
          </h3>
          {brand.description && (
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {brand.description}
            </p>
          )}
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-gray-500">{memberCount}</span>
            <span className={`text-xs px-2 py-1 rounded-full ${
              brand.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}>
              {status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};