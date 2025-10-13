// Основные типы для Show entity
export enum ShowStatus {
  UPCOMING = 'upcoming',
  ACTIVE = 'active',
  ENDED = 'ended'
}

// Базовая модель Show
export interface Show {
  id: number;
  name: string;
  description?: string;
  brandId: number;
  brandName?: string;
  brandLogo?: string;
  startDate: string;
  endDate: string;
  status: ShowStatus;
  totalStages: number;
  currentStage?: number;
  reward: number;
  participantsCount?: number;
  createdAt: string;
  updatedAt: string;
}

// Детальная информация о Show
export interface ShowDetails extends Show {
  stages: ShowStage[];
  participants: ShowParticipant[];
  rules?: string;
  prizes?: ShowPrize[];
}

// Модель стадии Show
export interface ShowStage {
  id: number;
  showId: number;
  stageNumber: number;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  task: string;
  reward: number;
  maxScore: number;
  isActive: boolean;
  isCompleted: boolean;
  userScore?: number;
}

// Модель участника Show
export interface ShowParticipant {
  id: number;
  showId: number;
  userId: number;
  userName?: string;
  userAvatar?: string;
  currentStage: number;
  totalScore: number;
  completedStages: number;
  rank?: number;
  isFinished: boolean;
  joinedAt: string;
}

// То же что и ShowParticipant для обратной совместимости
export type ShowParticipation = ShowParticipant;

// Результат Show
export interface ShowResult {
  participationId: number;
  userId: number;
  userName: string;
  userAvatar?: string;
  totalScore: number;
  rank: number;
  reward: number;
  completedStages: number;
}

// Приз в Show
export interface ShowPrize {
  id: number;
  showId: number;
  rank: number;
  name: string;
  description?: string;
  value: number;
  type: 'coins' | 'item' | 'badge';
  itemId?: number;
}

// DTO для создания Show
export interface CreateShowDto {
  name: string;
  description?: string;
  brandId: number;
  startDate: string;
  endDate: string;
  reward: number;
  rules?: string;
  stages?: CreateShowStageDto[];
}

// DTO для создания стадии
export interface CreateShowStageDto {
  stageNumber: number;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  task: string;
  reward: number;
  maxScore: number;
}

// DTO для обновления Show
export interface UpdateShowDto {
  name?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status?: ShowStatus;
  reward?: number;
  rules?: string;
}

// Фильтры для поиска Shows
export interface ShowFilters {
  status?: ShowStatus;
  brandId?: number;
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

// Ответ от API со списком Shows
export interface ShowsResponse {
  shows: Show[];
  total: number;
  limit: number;
  offset: number;
}

// Статистика участника
export interface ParticipantStats {
  showsParticipated: number;
  showsCompleted: number;
  totalScore: number;
  bestRank: number;
  totalRewards: number;
}

// Лидерборд
export interface LeaderboardEntry {
  position: number;
  userId: number;
  userName: string;
  userAvatar?: string;
  score: number;
  completedStages: number;
  change?: number; // изменение позиции
}

export interface Leaderboard {
  showId: number;
  entries: LeaderboardEntry[];
  totalParticipants: number;
  updatedAt: string;
}

// Результат прохождения этапа
export interface StageResult {
  id: number;
  participantId: number;
  stageId: number;
  score: number;
  completedAt: string;
  details?: any;
}

// Таблица лидеров для показа
export interface ShowLeaderboard {
  showId: number;
  participants: Array<{
    userId: number;
    userName?: string;
    userAvatar?: string;
    totalScore: number;
    completedStages: number;
    rank: number;
  }>;
  updatedAt: string;
}

// Расширенный интерфейс участника с дополнительными полями
export interface ShowParticipantExtended extends ShowParticipant {
  lastActivityAt?: string;
  maxParticipants?: number;
  entryFee?: number;
}

// Расширенный интерфейс показа
export interface ShowExtended extends Show {
  maxParticipants?: number;
  entryFee?: number;
}