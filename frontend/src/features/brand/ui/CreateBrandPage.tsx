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
import { CreateBrandConfirmModal } from './CreateBrandConfirmModal';

export const CreateBrandPage: React.FC = () => {
  const navigate = useNavigate();
  const [logo, setLogo] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [brandName, setBrandName] = useState('');
  const [brandDescription, setBrandDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState<{ message: string; type: string } | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const { t } = useTranslation();

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogo(URL.createObjectURL(file));
    }
  };

  const handleShowConfirmModal = () => {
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

    setShowConfirmModal(true);
  };

  const handleCreateBrand = async () => {
    // Простая защита от двойного клика
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      const response = await brandApi.create({
        name: brandName,
        description: brandDescription,
        logo: logoFile!,
      });

      if (response && response.brand && response.brand.id) {
        // Генерируем событие для обновления Footer
        window.dispatchEvent(new CustomEvent('brandCreated', { detail: response.brand }));
        setShowConfirmModal(false);
        navigate(`/brand/${response.brand.id}`);
      }
    } catch (err: any) {
      console.error('Ошибка при создании бренда:', err);
      setShowConfirmModal(false);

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
    <div className="screen-create-brand font-sans bg-ui-page-bg min-h-screen flex">
      <ErrorModal
        isOpen={!!modalError}
        onClose={() => setModalError(null)}
        message={modalError?.message}
        type={modalError?.type}
      />
      <div className="bg-ui-page-bg w-full max-w-md mx-auto flex flex-col justify-between min-h-screen relative px-xl py-lg pt-[100px]">
        {/* Кнопка назад */}


        {/* Верхняя часть */}
        <div className="flex flex-col items-center mt-md">
          {/* Заголовок */}
          <div className="text-3xl font-gill-bold text-text-primary mb-sm text-center">
            {t('createBrandTitle')}
          </div>

          {/* Подзаголовок */}
          <div className="text-xs font-gill-bold text-neutral-500 mb-sm leading-tight text-center w-[70%]">
            {t('createBrandSubtitle')}
          </div>


          {/* Сообщение об ошибке */}
          {error && (
            <div className="w-full py-sm px-md mb-md bg-neutral-100 border-2 border-brand-error text-brand-error-dark rounded-md text-center">
              {error}
            </div>
          )}

          {/* Логотип */}
          <div className="mx-auto mt-sm mb-md w-[100px] h-[100px] rounded-full bg-bg-surface shadow-medium flex items-center justify-center cursor-pointer relative overflow-hidden">
            <input
              type="file"
              accept="image/*"
              id="logo-input"
              className="absolute w-full h-full opacity-0 z-10 cursor-pointer"
              onChange={handleLogoChange}
            />
            {logo ? (
              <img src={logo} alt={t('logo')} className="w-full h-full object-cover rounded-full" />
            ) : (
              <img
                src="/icons/SelectedAvatarBrand.svg"
                alt={t('logo')}
                className="w-[48px] h-[48px] object-contain"
              />
            )}
          </div>

          {/* Метка под логотипом */}
          <div className="text-xl font-gill-light text-neutral-700 mb-4 text-center">
            {t('logo')}
          </div>

          {/* Поля ввода */}
          <div className="flex flex-col gap-xs w-full">
            <div>
              <input
                type="text"
                placeholder={t('brandName')}
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-md py-xs text-base border-2 border-neutral-600 rounded-full outline-none bg-bg-surface font-gill-light text-neutral-700"
                maxLength={15}
              />
              <div className="text-xs text-right mt-xs text-neutral-500">{brandName.length}/15</div>
            </div>
            <div>
              <input
                type="text"
                placeholder={t('brandDescription')}
                value={brandDescription}
                onChange={(e) => setBrandDescription(e.target.value)}
                className="w-full px-md py-xs text-base border-2 border-neutral-600 rounded-full outline-none bg-bg-surface font-gill-light text-neutral-700"
                maxLength={15}
              />
              <div className="text-xs text-right mt-xs text-neutral-500">
                {brandDescription.length}/15
              </div>
            </div>
          </div>
        </div>

        {/* Кнопка создания */}
        <div className="mb-[96px]">
          <button
            type="button"
            onClick={handleShowConfirmModal}
            disabled={loading}
            className="w-full bg-brand-create-button-bg text-brand-create-button-text text-xl font-gill-bold py-md rounded-full hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-sm"
          >
            {loading ? (
              'Создание...'
            ) : (
              <>
                Создать за 40
                <img 
                  src="/icons/sapphire.svg" 
                  alt="Sapphire" 
                  width="22" 
                  height="21" 
                  className="w-[22px] h-[21px]"
                />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Confirm Modal */}
      <CreateBrandConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleCreateBrand}
        brandName={brandName}
        isLoading={loading}
      />
    </div>
  );
};
