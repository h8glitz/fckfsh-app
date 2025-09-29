// News entity model
import { News } from './types';

export const newsModel = {
  // Получить отображаемый заголовок
  getDisplayTitle(news: News): string {
    return news.title || 'Без заголовка';
  },

  // Получить URL изображения
  getImageUrl(news: News): string {
    if (news.image) {
      return news.image.startsWith('http') 
        ? news.image 
        : `/uploads/news/${news.image}`;
    }
    return '/default-news.jpg';
  },

  // Форматировать дату
  getFormattedDate(news: News): string {
    const date = new Date(news.createdAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      if (diffHours === 0) {
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        return diffMinutes === 0 ? 'только что' : `${diffMinutes} мин. назад`;
      }
      return `${diffHours} ч. назад`;
    } else if (diffDays === 1) {
      return 'вчера';
    } else if (diffDays < 7) {
      return `${diffDays} дн. назад`;
    } else {
      return date.toLocaleDateString();
    }
  },

  // Получить короткое содержание
  getExcerpt(news: News, maxLength: number = 150): string {
    if (!news.content) return '';
    
    const plainText = news.content.replace(/<[^>]*>/g, '');
    if (plainText.length <= maxLength) return plainText;
    
    return plainText.substring(0, maxLength).trim() + '...';
  },

  // Получить статус новости
  getStatus(news: News): string {
    if (!news.isApproved) return 'На модерации';
    if (!news.isPublished) return 'Черновик';
    return 'Опубликовано';
  },

  // Получить цвет статуса
  getStatusColor(news: News): string {
    if (!news.isApproved) return '#F59E0B'; // yellow
    if (!news.isPublished) return '#6B7280'; // gray
    return '#10B981'; // green
  },

  // Форматировать количество просмотров
  formatViewCount(count: number): string {
    if (count < 1000) return count.toString();
    if (count < 1000000) return `${(count / 1000).toFixed(1)}K`;
    return `${(count / 1000000).toFixed(1)}M`;
  },

  // Форматировать количество лайков
  formatLikeCount(count: number): string {
    return this.formatViewCount(count);
  },

  // Проверить, можно ли редактировать
  canEdit(news: News, userId: number): boolean {
    return news.authorId === userId;
  },

  // Проверить, можно ли удалить
  canDelete(news: News, userId: number, isAdmin: boolean = false): boolean {
    return news.authorId === userId || isAdmin;
  },

  // Получить время чтения
  getReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const plainText = content.replace(/<[^>]*>/g, '');
    const wordCount = plainText.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  },

  // Получить теги в виде массива
  getTags(news: News): string[] {
    return news.tags || [];
  },

  // Получить имя автора
  getAuthorName(news: News): string {
    return news.author?.username || 'Аноним';
  },

  // Получить аватар автора
  getAuthorAvatar(news: News): string {
    if (news.author?.avatar) {
      return news.author.avatar.startsWith('http')
        ? news.author.avatar
        : `/uploads/avatars/${news.author.avatar}`;
    }
    return '/default-avatar.png';
  },

  // Проверить, является ли новость популярной
  isPopular(news: News): boolean {
    return news.viewCount > 1000 || news.likeCount > 100;
  },

  // Проверить, является ли новость новой
  isNew(news: News): boolean {
    const date = new Date(news.createdAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    return diffHours < 24;
  },

  // Получить мета-описание для SEO
  getMetaDescription(news: News): string {
    return this.getExcerpt(news, 160);
  }
};