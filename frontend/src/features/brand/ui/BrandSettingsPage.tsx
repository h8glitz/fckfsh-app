/**
 * BrandSettingsPage Component
 *
 * Settings page for brand management (edit name, description, delete brand)
 * Only accessible by brand creator
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { brandApi } from '../api/brandApi';
import { useAuth } from '@/features/auth';
import type { Brand } from '../model/types';

// Цены на изменения
const PRICE_CHANGE_NAME = 450;
const PRICE_CHANGE_DESCRIPTION = 300;

export const BrandSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { brandId } = useParams<{ brandId: string }>();
  const { user, updateUser } = useAuth();

  const [brand, setBrand] = useState<Brand | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Поля редактирования
  const [editingName, setEditingName] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');

  // Модалка подтверждения удаления
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Модалка подтверждения оплаты
  const [showPaymentModal, setShowPaymentModal] = useState<'name' | 'description' | null>(null);

  useEffect(() => {
    const loadBrand = async () => {
      if (!brandId) return;
      try {
        setLoading(true);
        const data = await brandApi.getById(parseInt(brandId));
        setBrand(data);
        setNewName(data.name);
        setNewDescription(data.description || '');
      } catch (error) {
        console.error('Ошибка загрузки бренда:', error);
      } finally {
        setLoading(false);
      }
    };
    loadBrand();
  }, [brandId]);

  // Telegram BackButton
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    const handleBack = () => navigate(`/brand/${brandId}`);
    tg.BackButton.show();
    tg.BackButton.onClick(handleBack);

    return () => {
      tg.BackButton.offClick(handleBack);
    };
  }, [navigate, brandId]);

  const handleSaveName = async () => {
    if (!brand || !newName.trim() || newName === brand.name) return;
    const userCoins = (user as any)?.coins || 0;
    if (!user || userCoins < PRICE_CHANGE_NAME) {
      alert('Недостаточно глэмов');
      return;
    }

    try {
      setSaving(true);
      await brandApi.update(brand.id, { name: newName.trim() });
      setBrand({ ...brand, name: newName.trim() });
      setEditingName(false);
      setShowPaymentModal(null);
      // Обновляем баланс пользователя
      if (updateUser) {
        updateUser({ ...user, coins: userCoins - PRICE_CHANGE_NAME } as any);
      }
      alert('Название успешно изменено!');
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      alert('Не удалось сохранить изменения');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDescription = async () => {
    if (!brand || newDescription === brand.description) return;
    const userCoins = (user as any)?.coins || 0;
    if (!user || userCoins < PRICE_CHANGE_DESCRIPTION) {
      alert('Недостаточно глэмов');
      return;
    }

    try {
      setSaving(true);
      await brandApi.update(brand.id, { description: newDescription.trim() });
      setBrand({ ...brand, description: newDescription.trim() });
      setEditingDescription(false);
      setShowPaymentModal(null);
      // Обновляем баланс пользователя
      if (updateUser) {
        updateUser({ ...user, coins: userCoins - PRICE_CHANGE_DESCRIPTION } as any);
      }
      alert('Описание успешно изменено!');
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      alert('Не удалось сохранить изменения');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBrand = async () => {
    if (!brand || deleteConfirmText !== brand.name) {
      alert('Введите название бренда для подтверждения');
      return;
    }

    try {
      setSaving(true);
      await brandApi.delete(brand.id);
      alert('Бренд успешно распущен');
      navigate('/brands');
    } catch (error) {
      console.error('Ошибка удаления:', error);
      alert('Не удалось удалить бренд');
    } finally {
      setSaving(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-ui-page-bg dark:bg-transparent">
        <div className="animate-spin rounded-full h-[48px] w-[48px] border-b-2 border-neutral-600"></div>
      </div>
    );
  }

  if (!brand) {
    return (
      <div className="flex items-center justify-center h-screen bg-ui-page-bg dark:bg-transparent">
        <p className="text-text-secondary">Бренд не найден</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ui-page-bg dark:bg-transparent pt-[100px] pb-[100px] px-[20px]">
      {/* Header */}
      <h1 className="text-2xl font-gill-bold text-center text-black dark:text-white mb-[40px]">
        Настройки бренда
      </h1>

      {/* Баланс */}
      <div className="flex justify-center mb-[30px]">
        <div className="flex items-center gap-[8px] bg-white dark:bg-[#1A1A1A] rounded-full px-[16px] py-[8px]">
          <img src="/icons/glam.svg" alt="Glam" className="w-[20px] h-[20px]" />
          <span className="font-gill-bold text-black dark:text-white">{(user as any)?.coins || 0}</span>
        </div>
      </div>

      {/* Изменить название */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-[20px] mb-[16px]">
        <div className="flex items-center justify-between mb-[12px]">
          <h3 className="font-gill-bold text-black dark:text-white">Название</h3>
          <div className="flex items-center gap-[4px] text-sm text-neutral-500 dark:text-neutral-400">
            <img src="/icons/glam.svg" alt="Glam" className="w-[14px] h-[14px]" />
            <span>{PRICE_CHANGE_NAME}</span>
          </div>
        </div>
        
        {editingName ? (
          <div>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-[#F5F5F5] dark:bg-[#2A2A2A] rounded-[12px] px-[16px] py-[12px] text-black dark:text-white outline-none mb-[12px]"
              placeholder="Новое название"
              maxLength={30}
            />
            <div className="flex gap-[12px]">
              <button
                onClick={() => {
                  setEditingName(false);
                  setNewName(brand.name);
                }}
                className="flex-1 bg-[#E5E5E5] dark:bg-[#333333] text-black dark:text-white rounded-[12px] py-[12px] font-gill-bold"
              >
                Отмена
              </button>
              <button
                onClick={() => setShowPaymentModal('name')}
                disabled={!newName.trim() || newName === brand.name}
                className="flex-1 bg-black dark:bg-white text-white dark:text-black rounded-[12px] py-[12px] font-gill-bold disabled:opacity-50"
              >
                Сохранить
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-black dark:text-white">{brand.name}</span>
            <button
              onClick={() => setEditingName(true)}
              className="text-sm text-neutral-500 dark:text-neutral-400 hover:opacity-70"
            >
              Изменить
            </button>
          </div>
        )}
      </div>

      {/* Изменить описание */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-[20px] mb-[16px]">
        <div className="flex items-center justify-between mb-[12px]">
          <h3 className="font-gill-bold text-black dark:text-white">Описание</h3>
          <div className="flex items-center gap-[4px] text-sm text-neutral-500 dark:text-neutral-400">
            <img src="/icons/glam.svg" alt="Glam" className="w-[14px] h-[14px]" />
            <span>{PRICE_CHANGE_DESCRIPTION}</span>
          </div>
        </div>
        
        {editingDescription ? (
          <div>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full bg-[#F5F5F5] dark:bg-[#2A2A2A] rounded-[12px] px-[16px] py-[12px] text-black dark:text-white outline-none mb-[12px] resize-none"
              placeholder="Новое описание"
              rows={4}
              maxLength={200}
            />
            <div className="flex gap-[12px]">
              <button
                onClick={() => {
                  setEditingDescription(false);
                  setNewDescription(brand.description || '');
                }}
                className="flex-1 bg-[#E5E5E5] dark:bg-[#333333] text-black dark:text-white rounded-[12px] py-[12px] font-gill-bold"
              >
                Отмена
              </button>
              <button
                onClick={() => setShowPaymentModal('description')}
                disabled={newDescription === (brand.description || '')}
                className="flex-1 bg-black dark:bg-white text-white dark:text-black rounded-[12px] py-[12px] font-gill-bold disabled:opacity-50"
              >
                Сохранить
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-black dark:text-white line-clamp-2">
              {brand.description || 'Нет описания'}
            </span>
            <button
              onClick={() => setEditingDescription(true)}
              className="text-sm text-neutral-500 dark:text-neutral-400 hover:opacity-70 flex-shrink-0 ml-[12px]"
            >
              Изменить
            </button>
          </div>
        )}
      </div>

      {/* Распустить бренд */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-[20px] mt-[40px]">
        <h3 className="font-gill-bold text-[#E53935] mb-[8px]">Опасная зона</h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-[16px]">
          Распустить бренд. Это действие нельзя отменить.
        </p>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="w-full bg-[#E53935] text-white rounded-[12px] py-[12px] font-gill-bold hover:opacity-90"
        >
          Распустить бренд
        </button>
      </div>

      {/* Модалка подтверждения оплаты */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-[20px]">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-[24px] p-[24px] w-full max-w-[340px]">
            <h3 className="text-xl font-gill-bold text-center text-black dark:text-white mb-[16px]">
              Подтверждение
            </h3>
            <p className="text-center text-neutral-600 dark:text-neutral-400 mb-[24px]">
              Изменение {showPaymentModal === 'name' ? 'названия' : 'описания'} стоит{' '}
              <span className="font-gill-bold text-black dark:text-white">
                {showPaymentModal === 'name' ? PRICE_CHANGE_NAME : PRICE_CHANGE_DESCRIPTION}
              </span>{' '}
              глэмов
            </p>
            <div className="flex gap-[12px]">
              <button
                onClick={() => setShowPaymentModal(null)}
                className="flex-1 bg-[#E5E5E5] dark:bg-[#333333] text-black dark:text-white rounded-[12px] py-[12px] font-gill-bold"
              >
                Отмена
              </button>
              <button
                onClick={showPaymentModal === 'name' ? handleSaveName : handleSaveDescription}
                disabled={saving}
                className="flex-1 bg-black dark:bg-white text-white dark:text-black rounded-[12px] py-[12px] font-gill-bold disabled:opacity-50"
              >
                {saving ? '...' : 'Оплатить'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модалка удаления */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-[20px]">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-[24px] p-[24px] w-full max-w-[340px]">
            <h3 className="text-xl font-gill-bold text-center text-[#E53935] mb-[16px]">
              Распустить бренд?
            </h3>
            <p className="text-center text-neutral-600 dark:text-neutral-400 mb-[16px]">
              Это действие нельзя отменить. Все участники будут исключены.
            </p>
            <p className="text-center text-sm text-neutral-500 dark:text-neutral-400 mb-[12px]">
              Введите название бренда для подтверждения:
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              className="w-full bg-[#F5F5F5] dark:bg-[#2A2A2A] rounded-[12px] px-[16px] py-[12px] text-black dark:text-white outline-none mb-[16px] text-center"
              placeholder={brand.name}
            />
            <div className="flex gap-[12px]">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmText('');
                }}
                className="flex-1 bg-[#E5E5E5] dark:bg-[#333333] text-black dark:text-white rounded-[12px] py-[12px] font-gill-bold"
              >
                Отмена
              </button>
              <button
                onClick={handleDeleteBrand}
                disabled={saving || deleteConfirmText !== brand.name}
                className="flex-1 bg-[#E53935] text-white rounded-[12px] py-[12px] font-gill-bold disabled:opacity-50"
              >
                {saving ? '...' : 'Удалить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
