export interface Show {
  id: number;
  name: string;
  brandId: number;
  brandName: string;
  brandLogo: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'active' | 'ended';
  totalStages: number;
  currentStage: number;
  reward: number;
  participants: number;
}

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
  isCompleted: boolean;
  userScore?: number;
  maxScore: number;
}

export interface ShowParticipation {
  id: number;
  showId: number;
  userId: number;
  currentStage: number;
  totalScore: number;
  completedStages: number;
  rank?: number;
  isFinished: boolean;
}

export interface ShowResult {
  participationId: number;
  userId: number;
  userName: string;
  userAvatar: string;
  totalScore: number;
  rank: number;
  reward: number;
}

export interface ShowsProps {
  onSelectShow?: (show: Show) => void;
}

export interface ShowState {
  shows: Show[];
  selectedShow: Show | null;
  currentParticipation: ShowParticipation | null;
  currentStage: ShowStage | null;
  leaderboard: ShowResult[];
  isLoading: boolean;
  error: string | null;
}

export interface ShowActions {
  loadShows: () => Promise<void>;
  selectShow: (show: Show) => void;
  joinShow: (showId: number) => Promise<void>;
  submitStageResult: (stageId: number, score: number) => Promise<void>;
  loadLeaderboard: (showId: number) => Promise<void>;
  goToNextStage: () => Promise<void>;
}