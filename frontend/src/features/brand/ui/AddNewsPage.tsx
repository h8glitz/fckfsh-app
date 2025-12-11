import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { brandNewsApi } from '@/shared/api/brandNews';

export const AddNewsPage: React.FC = () => {
  const { brandId } = useParams<{ brandId: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('Размер изображения не должен превышать 10MB');
        return;
      }
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        setError('Размер видео не должен превышать 50MB');
        return;
      }
      setVideo(file);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError('Заполните все обязательные поля');
      return;
    }

    // Валидация согласно требованиям модели на бэкенде
    if (title.trim().length < 1) {
      setError('Заголовок не может быть пустым');
      return;
    }

    if (content.trim().length < 2) {
      setError('Текст новости должен содержать минимум 2 символа');
      return;
    }

    if (!brandId) {
      setError('Не указан ID бренда');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const result = await brandNewsApi.createNews({
        brandId: parseInt(brandId),
        title: title.trim(),
        content: content.trim(),
        image: image || undefined,
        video: video || undefined,
      });

      if (result) {
        // Показываем уведомление
        if (window.Telegram?.WebApp?.showAlert) {
          window.Telegram.WebApp.showAlert('✅ Новость отправлена на модерацию! После проверки администратором она появится в ленте.');
        } else {
          alert('✅ Новость отправлена на модерацию! После проверки администратором она появится в ленте.');
        }
      }

      // Успешно создано - возвращаемся на страницу бренда
      navigate(`/brand/${brandId}`);
    } catch (err: any) {
      console.error('Ошибка при создании новости:', err);
      setError(err.response?.data?.error || 'Не удалось создать новость');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ui-page-bg pt-[52px] pb-[100px]">
      {/* Header */}
      <div className="w-full h-[63px] flex items-center justify-between px-[35px]">
        <button onClick={() => navigate(`/brand/${brandId}`)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-black dark:text-white">
            <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <h1 className="text-2xl font-gill-bold text-black dark:text-white">
          Добавить новость
        </h1>
        <div className="w-[24px]" /> {/* Placeholder для баланса хедера */}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="px-[35px]">
        {/* Ошибка */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 px-md py-sm rounded-xl mb-md">
            {error}
          </div>
        )}

        {/* Заголовок */}
        <div className="mb-lg">
          <label className="block text-sm font-semibold text-neutral-600 dark:text-neutral-400 mb-sm">
            Заголовок *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl px-md py-sm text-black dark:text-white focus:outline-none focus:border-blue-500"
            placeholder="Введите заголовок новости"
            maxLength={255}
            disabled={isSubmitting}
          />
          <div className="text-xs text-neutral-500 mt-xs text-right">
            {title.length}/255
          </div>
        </div>

        {/* Контент */}
        <div className="mb-lg">
          <label className="block text-sm font-semibold text-neutral-600 dark:text-neutral-400 mb-sm">
            Текст новости * <span className="text-xs font-normal">(минимум 2 символа)</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl px-md py-sm text-black dark:text-white focus:outline-none focus:border-blue-500 min-h-[150px] resize-y"
            placeholder="Расскажите о новости..."
            maxLength={5000}
            disabled={isSubmitting}
          />
          <div className="text-xs text-neutral-500 mt-xs text-right">
            {content.length}/5000
          </div>
        </div>

        {/* Изображение */}
        <div className="mb-lg">
          <label className="block text-sm font-semibold text-neutral-600 dark:text-neutral-400 mb-sm">
            Изображение (необязательно)
          </label>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/gif"
            onChange={handleImageChange}
            className="hidden"
            disabled={isSubmitting}
          />

          {imagePreview ? (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-[200px] object-cover rounded-xl"
              />
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setImagePreview(null);
                  if (imageInputRef.current) {
                    imageInputRef.current.value = '';
                  }
                }}
                className="absolute top-sm right-sm bg-red-500 text-white rounded-full p-xs hover:bg-red-600"
                disabled={isSubmitting}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="w-full bg-neutral-100 dark:bg-neutral-800 border-2 border-dashed border-neutral-300 dark:border-neutral-600 rounded-xl py-lg flex flex-col items-center justify-center hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
              disabled={isSubmitting}
            >
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="text-neutral-500 mb-sm">
                <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span className="text-sm text-neutral-500">Загрузить изображение</span>
              <span className="text-xs text-neutral-400 mt-xs">JPG, PNG, GIF до 10MB</span>
            </button>
          )}
        </div>

        {/* Видео */}
        <div className="mb-lg">
          <label className="block text-sm font-semibold text-neutral-600 dark:text-neutral-400 mb-sm">
            Видео (необязательно)
          </label>

          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm"
            onChange={handleVideoChange}
            className="hidden"
            disabled={isSubmitting}
          />

          {video ? (
            <div className="bg-neutral-100 dark:bg-neutral-800 rounded-xl p-md flex items-center justify-between">
              <div className="flex items-center gap-sm">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-neutral-500">
                  <path d="M8 5v14l11-7z"/>
                </svg>
                <span className="text-sm text-black dark:text-white">{video.name}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVideo(null);
                  if (videoInputRef.current) {
                    videoInputRef.current.value = '';
                  }
                }}
                className="text-red-500 hover:text-red-600"
                disabled={isSubmitting}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="w-full bg-neutral-100 dark:bg-neutral-800 border-2 border-dashed border-neutral-300 dark:border-neutral-600 rounded-xl py-md flex items-center justify-center gap-sm hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
              disabled={isSubmitting}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-neutral-500">
                <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span className="text-sm text-neutral-500">Загрузить видео (MP4, WebM до 50MB)</span>
            </button>
          )}
        </div>

        {/* Кнопки */}
        <div className="flex gap-sm">
          <button
            type="button"
            onClick={() => navigate(`/brand/${brandId}`)}
            className="flex-1 bg-neutral-200 dark:bg-neutral-800 text-black dark:text-white rounded-xl px-lg py-md font-bold hover:opacity-90 transition-opacity"
            disabled={isSubmitting}
          >
            Отмена
          </button>
          <button
            type="submit"
            className="flex-1 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-xl px-lg py-md font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Отправка...' : 'Опубликовать'}
          </button>
        </div>

        <p className="text-xs text-neutral-500 text-center mt-md">
          * Новость будет отправлена на модерацию перед публикацией
        </p>
      </form>
    </div>
  );
};