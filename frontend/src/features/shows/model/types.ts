// Show types matching backend API and data-model.md

export interface Show {
  id: number;
  name: string;
  brand: string;
  description: string;
  requiredLevel: number;
  totalStages: number;
  stageTimeMinutes: number;
  waitTimeMinutes: number;
  rewardCoins: number;
  backgroundImage: string;
  brandIcon: string;
  isActive: boolean;
  isUnlocked?: boolean;
  canParticipate?: boolean;
  cooldownRemaining?: number;
  currentParticipation?: ShowParticipation;
  ShowStages?: ShowStage[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ShowStage {
  id: number;
  showId: number;
  stageNumber: number;
  title: string;
  hasCaptcha: boolean;
  captchaType?: CaptchaType;
  timeMinutes: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ShowParticipation {
  id: number;
  userId: number;
  showId: number;
  currentStage: number;
  status: ShowStatus;
  completedStages: number[];
  startedAt: string;
  completedAt?: string;
  failedAt?: string;
  stageStartTime?: string;
  Show?: Show;
  currentStageInfo?: ShowStage;
  needsCaptcha?: boolean;
  timeExpired?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export enum ShowStatus {
  Active = 'active',
  Completed = 'completed',
  Failed = 'failed',
  Abandoned = 'abandoned',
}

export enum CaptchaType {
  ButtonColor = 'button_color',
  Math = 'math',
  ImageSelect = 'image_select',
  Text = 'text',
  Memory = 'memory',
}

export interface ShowResult {
  showData: Show;
  stagesCompleted: number;
  totalStages: number;
  rewards: {
    experience?: number;
    glams?: number;
    items?: any[];
  };
}

// API Response types
export interface StartShowResponse {
  participation: ShowParticipation;
}

export interface CompleteStageResponse {
  participation?: ShowParticipation;
  reward?: number;
  items?: any[];
  nextStage?: number;
}