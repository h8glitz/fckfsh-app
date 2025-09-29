import { Trade, TradeOffer, TradeStatus, TradeItem, TradeStats } from './types';

class ExchangeModel {
  private offers: Map<string, TradeOffer> = new Map();
  private trades: Map<string, Trade> = new Map();

  // Добавить новое предложение
  addOffer(offer: TradeOffer): void {
    this.offers.set(offer.id, offer);
  }

  // Получить предложение по ID
  getOffer(id: string): TradeOffer | undefined {
    return this.offers.get(id);
  }

  // Получить все предложения
  getAllOffers(): TradeOffer[] {
    return Array.from(this.offers.values());
  }

  // Получить предложения по статусу
  getOffersByStatus(status: TradeStatus): TradeOffer[] {
    return Array.from(this.offers.values())
      .filter(offer => offer.status === status);
  }

  // Получить активные предложения для пользователя
  getActiveOffersForUser(userId: number): {
    incoming: TradeOffer[];
    outgoing: TradeOffer[];
  } {
    const allOffers = Array.from(this.offers.values())
      .filter(offer => offer.status === 'pending');

    return {
      incoming: allOffers.filter(offer => offer.toUserId === userId),
      outgoing: allOffers.filter(offer => offer.fromUserId === userId),
    };
  }

  // Обновить статус предложения
  updateOfferStatus(offerId: string, status: TradeStatus, reason?: string): void {
    const offer = this.offers.get(offerId);
    if (!offer) return;

    offer.status = status;
    offer.updatedAt = new Date().toISOString();

    // Создать запись о сделке при принятии
    if (status === 'accepted') {
      const trade: Trade = {
        id: `trade_${offerId}`,
        offer,
        completedAt: new Date().toISOString(),
      };
      this.trades.set(trade.id, trade);
    }

    // Добавить причину отмены/отклонения
    if ((status === 'rejected' || status === 'cancelled') && reason) {
      const trade: Trade = {
        id: `trade_${offerId}`,
        offer,
        [status === 'rejected' ? 'rejectedAt' : 'cancelledAt']: new Date().toISOString(),
        reason,
      };
      this.trades.set(trade.id, trade);
    }
  }

  // Проверить истекшие предложения
  checkExpiredOffers(): void {
    const now = new Date();
    Array.from(this.offers.values()).forEach(offer => {
      if (
        offer.status === 'pending' &&
        offer.expiresAt &&
        new Date(offer.expiresAt) < now
      ) {
        this.updateOfferStatus(offer.id, 'expired');
      }
    });
  }

  // Получить историю сделок
  getTradeHistory(userId?: number): Trade[] {
    const allTrades = Array.from(this.trades.values());
    
    if (userId) {
      return allTrades.filter(trade => 
        trade.offer.fromUserId === userId || 
        trade.offer.toUserId === userId
      );
    }
    
    return allTrades;
  }

  // Рассчитать статистику
  calculateStats(userId: number): TradeStats {
    const userTrades = this.getTradeHistory(userId);
    
    const stats: TradeStats = {
      totalTrades: userTrades.length,
      successfulTrades: 0,
      rejectedTrades: 0,
      cancelledTrades: 0,
      tradingPartners: 0,
    };

    const partnersMap = new Map<number, number>();

    userTrades.forEach(trade => {
      if (trade.completedAt) stats.successfulTrades++;
      if (trade.rejectedAt) stats.rejectedTrades++;
      if (trade.cancelledAt) stats.cancelledTrades++;

      // Подсчет партнеров по торговле
      const partnerId = trade.offer.fromUserId === userId 
        ? trade.offer.toUserId 
        : trade.offer.fromUserId;
      
      const partnerName = trade.offer.fromUserId === userId
        ? trade.offer.toUserName
        : trade.offer.fromUserName;

      partnersMap.set(partnerId, (partnersMap.get(partnerId) || 0) + 1);
    });

    stats.tradingPartners = partnersMap.size;

    // Найти самого частого партнера
    if (partnersMap.size > 0) {
      const [mostTradedId, tradeCount] = Array.from(partnersMap.entries())
        .sort(([, a], [, b]) => b - a)[0];

      const mostTradedTrade = userTrades.find(trade => 
        trade.offer.fromUserId === mostTradedId || 
        trade.offer.toUserId === mostTradedId
      );

      if (mostTradedTrade) {
        stats.mostTradedWith = {
          userId: mostTradedId,
          userName: mostTradedTrade.offer.fromUserId === mostTradedId
            ? mostTradedTrade.offer.fromUserName
            : mostTradedTrade.offer.toUserName,
          tradeCount,
        };
      }
    }

    return stats;
  }

  // Проверить, можно ли создать предложение
  canCreateOffer(fromUserId: number, toUserId: number): {
    canCreate: boolean;
    reason?: string;
  } {
    // Проверка на активные предложения между пользователями
    const existingOffers = Array.from(this.offers.values())
      .filter(offer => 
        offer.status === 'pending' &&
        ((offer.fromUserId === fromUserId && offer.toUserId === toUserId) ||
         (offer.fromUserId === toUserId && offer.toUserId === fromUserId))
      );

    if (existingOffers.length > 0) {
      return {
        canCreate: false,
        reason: 'У вас уже есть активное предложение с этим пользователем',
      };
    }

    return { canCreate: true };
  }
}

export const exchangeModel = new ExchangeModel();