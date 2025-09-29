import { Show, ShowStage, ShowParticipant, ShowStatus, StageResult, ShowLeaderboard, ShowExtended } from './types';

class ShowModel {
  private shows: Map<number, Show> = new Map();
  private stages: Map<number, ShowStage[]> = new Map();
  private participants: Map<number, ShowParticipant[]> = new Map();
  private stageResults: Map<string, StageResult> = new Map();

  // Инициализация показов
  initShows(shows: Show[]): void {
    shows.forEach(show => {
      this.shows.set(show.id, show);
    });
  }

  // Инициализация этапов показа
  initStages(showId: number, stages: ShowStage[]): void {
    this.stages.set(showId, stages);
  }

  // Получить показ по ID
  getShow(id: number): Show | undefined {
    return this.shows.get(id);
  }

  // Получить все показы
  getAllShows(): Show[] {
    return Array.from(this.shows.values());
  }

  // Получить показы по статусу
  getShowsByStatus(status: ShowStatus): Show[] {
    return Array.from(this.shows.values())
      .filter(show => show.status === status);
  }

  // Получить активные показы
  getActiveShows(): Show[] {
    const now = new Date();
    return Array.from(this.shows.values())
      .filter(show => {
        const startDate = new Date(show.startDate);
        const endDate = new Date(show.endDate);
        return startDate <= now && now <= endDate;
      });
  }

  // Получить этапы показа
  getShowStages(showId: number): ShowStage[] {
    return this.stages.get(showId) || [];
  }

  // Получить текущий этап
  getCurrentStage(showId: number): ShowStage | undefined {
    const stages = this.getShowStages(showId);
    const now = new Date();
    
    return stages.find(stage => {
      const startDate = new Date(stage.startDate);
      const endDate = new Date(stage.endDate);
      return startDate <= now && now <= endDate;
    });
  }

  // Добавить участника
  addParticipant(participant: ShowParticipant): void {
    const showParticipants = this.participants.get(participant.showId) || [];
    showParticipants.push(participant);
    this.participants.set(participant.showId, showParticipants);
    
    // Обновить количество участников в показе
    const show = this.shows.get(participant.showId);
    if (show) {
      show.participantsCount = (show.participantsCount || 0) + 1;
    }
  }

  // Получить участников показа
  getShowParticipants(showId: number): ShowParticipant[] {
    return this.participants.get(showId) || [];
  }

  // Проверить, является ли пользователь участником
  isParticipant(showId: number, userId: number): boolean {
    const participants = this.getShowParticipants(showId);
    return participants.some(p => p.userId === userId);
  }

  // Добавить результат этапа
  addStageResult(result: StageResult): void {
    const key = `${result.participantId}_${result.stageId}`;
    this.stageResults.set(key, result);
    
    // Обновить данные участника
    const allParticipants = Array.from(this.participants.values()).flat();
    const participant = allParticipants.find(p => p.id === result.participantId);
    
    if (participant) {
      participant.totalScore += result.score;
      participant.completedStages++;
      // participant.lastActivityAt = result.completedAt; // Закомментировано, так как поле отсутствует в базовом типе
      
      // Переход на следующий этап
      const stages = this.getShowStages(participant.showId);
      const currentStageIndex = stages.findIndex(s => s.id === result.stageId);
      if (currentStageIndex < stages.length - 1) {
        participant.currentStage = stages[currentStageIndex + 1].stageNumber;
      }
    }
  }

  // Получить результат этапа
  getStageResult(participantId: number, stageId: number): StageResult | undefined {
    const key = `${participantId}_${stageId}`;
    return this.stageResults.get(key);
  }

  // Рассчитать таблицу лидеров
  calculateLeaderboard(showId: number): ShowLeaderboard {
    const participants = this.getShowParticipants(showId)
      .sort((a, b) => {
        // Сортировка по очкам, затем по количеству пройденных этапов
        if (b.totalScore !== a.totalScore) {
          return b.totalScore - a.totalScore;
        }
        return b.completedStages - a.completedStages;
      })
      .map((participant, index) => ({
        userId: participant.userId,
        userName: participant.userName,
        userAvatar: participant.userAvatar,
        totalScore: participant.totalScore,
        completedStages: participant.completedStages,
        rank: index + 1,
      }));

    return {
      showId,
      participants,
      updatedAt: new Date().toISOString(),
    };
  }

  // Проверить, может ли пользователь участвовать
  canJoinShow(show: ShowExtended, userId: number, userBalance?: number): {
    canJoin: boolean;
    reason?: string;
  } {
    // Проверка статуса
    if (show.status !== 'active' && show.status !== 'upcoming') {
      return { canJoin: false, reason: 'Показ завершен или отменен' };
    }

    // Проверка даты начала
    if (new Date(show.startDate) < new Date()) {
      return { canJoin: false, reason: 'Показ уже начался' };
    }

    // Проверка на участие
    if (this.isParticipant(show.id, userId)) {
      return { canJoin: false, reason: 'Вы уже участвуете в этом показе' };
    }

    // Проверка максимального количества участников
    if (show.maxParticipants && show.participantsCount !== undefined && show.participantsCount >= show.maxParticipants) {
      return { canJoin: false, reason: 'Достигнуто максимальное количество участников' };
    }

    // Проверка входной платы
    if (show.entryFee && userBalance !== undefined && userBalance < show.entryFee) {
      return { canJoin: false, reason: 'Недостаточно средств для участия' };
    }

    return { canJoin: true };
  }
}

export const showModel = new ShowModel();