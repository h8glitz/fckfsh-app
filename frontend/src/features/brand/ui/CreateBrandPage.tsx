/**
 * CreateBrandPage Component
 * 
 * Page to create a new brand
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { brandApi } from '../api/brandApi';
import { ErrorModal } from './ErrorModal';

export const CreateBrandPage: React.FC = () => {
  const navigate = useNavigate();
  const [logo, setLogo] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [brandName, setBrandName] = useState('');
  const [brandDescription, setBrandDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState<{ message: string; type: string } | null>(null);
  const { t } = useTranslation();

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogo(URL.createObjectURL(file));
    }
  };

  const handleCreateBrand = async () => {
    // Простая защита от двойного клика
    if (loading) return;

    // Валидация
    if (!brandName.trim() || !brandDescription.trim()) {
      setModalError({ message: t('brandNameRequired'), type: 'text' });
      return;
    }
    if (!logoFile) {
      setModalError({ message: t('logoRequired'), type: 'message' });
      return;
    }
    if (brandName.trim().length > 15) {
      setError('Название бренда не должно превышать 15 символов');
      return;
    }
    if (brandDescription.trim().length > 15) {
      setError('Описание бренда не должно превышать 15 символов');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await brandApi.create({
        name: brandName,
        description: brandDescription,
        logo: logoFile,
      });

      if (response && response.brand && response.brand.id) {
        // Генерируем событие для обновления Footer
        window.dispatchEvent(new CustomEvent('brandCreated', { detail: response.brand }));
        navigate(`/brand/${response.brand.id}`);
      }
    } catch (err: any) {
      console.error('Ошибка при создании бренда:', err);
      
      if (err.message && err.message.includes('уже существует')) {
        setError(`Бренд с именем "${brandName}" уже существует.`);
      } else if (err.message && err.message.includes('уже есть бренд')) {
        setError('У вас уже есть бренд! Вы не можете создать более одного бренда.');
      } else {
        setError(err.message || 'Произошла ошибка при создании бренда');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="screen-create-brand font-sans bg-[#e2e2e2] min-h-screen flex">
      <ErrorModal
        isOpen={!!modalError}
        onClose={() => setModalError(null)}
        message={modalError?.message}
        type={modalError?.type}
      />
      <div className="bg-[#e3e3e2] w-full max-w-md mx-auto flex flex-col justify-between min-h-screen relative px-8 py-6 pt-[100px]">
        {/* Кнопка назад */}
        <button className="absolute left-6 top-[70px]" onClick={handleBack}>
          <img src="/icons/back.svg" alt="Назад" className="w-6 h-6" />
        </button>

        {/* Верхняя часть */}
        <div className="flex flex-col items-center mt-4">
          {/* Заголовок */}
          <div className="text-[28px] font-gill-bold text-[#000000] mb-2 text-center">
            {t('createBrandTitle')}
          </div>

          {/* Подзаголовок */}
          <div className="text-[12px] font-gill-bold text-[#8e8e8e] mb-6 leading-tight text-center w-[70%]">
            {t('createBrandSubtitle')}
          </div>

          {/* Сообщение об ошибке */}
          {error && (
            <div className="w-full py-2 px-4 mb-4 bg-[#ffebee] text-[#f44336] rounded-lg text-center">
              {error}
            </div>
          )}

          {/* Логотип */}
          <div className="mx-auto mt-2 mb-4 w-[100px] h-[100px] rounded-full bg-white shadow flex items-center justify-center cursor-pointer relative overflow-hidden">
            <input
              type="file"
              accept="image/*"
              id="logo-input"
              className="absolute w-full h-full opacity-0 z-10 cursor-pointer"
              onChange={handleLogoChange}
            />
            {logo ? (
              <img
                src={logo}
                alt={t('logo')}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <img
                src="/icons/SelectedAvatarBrand.svg"
                alt={t('logo')}
                className="w-[50px] h-[50px] object-contain"
              />
            )}
          </div>

          {/* Метка под логотипом */}
          <div className="text-[20px] font-gill-light text-[#4a4a4a] mb-6 text-center">
            {t('logo')}
          </div>

          {/* Поля ввода */}
          <div className="flex flex-col gap-4 w-full">
            <div>
              <input
                type="text"
                placeholder={t('brandName')}
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-4 py-1 text-[16px] border-2 border-[#888] rounded-full outline-none bg-white font-gill-light text-[#4a4a4a]"
                maxLength={15}
              />
              <div className="text-xs text-right mt-1 text-gray-500">{brandName.length}/15</div>
            </div>
            <div>
              <input
                type="text"
                placeholder={t('brandDescription')}
                value={brandDescription}
                onChange={(e) => setBrandDescription(e.target.value)}
                className="w-full px-4 py-1 text-[16px] border-2 border-[#888] rounded-full outline-none bg-white font-gill-light text-[#4a4a4a]"
                maxLength={15}
              />
              <div className="text-xs text-right mt-1 text-gray-500">
                {brandDescription.length}/15
              </div>
            </div>
          </div>
        </div>

        {/* Кнопка создания */}
        <div className="mb-24">
          <button
            type="button"
            onClick={handleCreateBrand}
            disabled={loading}
            className="w-full bg-white text-[#4a4a4a] text-[20px] font-gill-bold py-4 rounded-full hover:bg-[#f0f0f0] transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Создание...' : t('createBrand')}
          </button>
        </div>
      </div>
    </div>
  );
};

