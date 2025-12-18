
import { Transaction, TransactionType, Position, Country, MonthlyRealizedGain, Lot, AssetCategory, MatchedLot, RealizedGainDetail } from '../types';

export const calculateConsolidatedData = (transactions: Transaction[], usdRate: number = 5.0) => {
  const sortedTx = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const positions: Record<string, Position> = {};
  const gainsByMonth: Record<string, number> = {};
  const sellMatches: Record<string, MatchedLot[]> = {};
  const realizedGainDetails: RealizedGainDetail[] = [];

  sortedTx.forEach(tx => {
    const key = `${tx.country}:${tx.ticker}`;
    if (!positions[key]) {
      positions[key] = {
        ticker: tx.ticker,
        country: tx.country,
        category: tx.category,
        totalQuantity: 0,
        averagePrice: 0,
        totalInvested: 0,
        totalDividends: 0,
        lots: []
      };
    }

    const pos = positions[key];
    const monthKey = tx.date.substring(0, 7);

    if (tx.type === TransactionType.BUY || tx.type === TransactionType.BONUS) {
      const totalCost = (pos.totalQuantity * pos.averagePrice) + (tx.quantity * tx.unitPrice) + tx.fees;
      pos.totalQuantity += tx.quantity;
      pos.averagePrice = totalCost / pos.totalQuantity;
      pos.totalInvested = pos.totalQuantity * pos.averagePrice;

      pos.lots.push({
        date: tx.date,
        quantity: tx.quantity,
        originalQuantity: tx.quantity,
        unitPrice: tx.unitPrice,
        fees: tx.fees
      });

    } else if (tx.type === TransactionType.SELL) {
      let remainingToSell = tx.quantity;
      let totalCostBasisOfSoldUnits = 0;
      const currentMatches: MatchedLot[] = [];
      
      const lotsCopy = [...pos.lots];
      while (remainingToSell > 0 && lotsCopy.length > 0) {
        const currentLot = lotsCopy[0];
        const qtyToConsume = Math.min(remainingToSell, currentLot.quantity);
        const buyFeesPerUnit = currentLot.fees / currentLot.originalQuantity;
        const lotCostBasis = qtyToConsume * (currentLot.unitPrice + buyFeesPerUnit);
        
        currentMatches.push({
          buyDate: currentLot.date,
          quantity: qtyToConsume,
          buyPrice: currentLot.unitPrice,
          costBasis: lotCostBasis
        });

        totalCostBasisOfSoldUnits += lotCostBasis;
        currentLot.quantity -= qtyToConsume;
        remainingToSell -= qtyToConsume;

        if (currentLot.quantity <= 0) {
          lotsCopy.shift();
        }
      }
      
      pos.lots = lotsCopy;
      sellMatches[tx.id] = currentMatches;

      const totalProceeds = (tx.quantity * tx.unitPrice) - tx.fees;
      const realizedGain = totalProceeds - totalCostBasisOfSoldUnits;
      
      realizedGainDetails.push({
        id: tx.id,
        date: tx.date,
        ticker: tx.ticker,
        country: tx.country,
        quantity: tx.quantity,
        sellPrice: tx.unitPrice,
        costBasis: totalCostBasisOfSoldUnits,
        gain: realizedGain,
        month: monthKey
      });

      pos.totalQuantity -= tx.quantity;
      pos.totalInvested = pos.totalQuantity * pos.averagePrice;

      gainsByMonth[monthKey] = (gainsByMonth[monthKey] || 0) + realizedGain;

    } else if (tx.type === TransactionType.DIVIDEND) {
      const dividendAmount = (tx.quantity * tx.unitPrice) - tx.fees;
      pos.totalDividends += dividendAmount;
    }
  });

  const activePositions = Object.values(positions).filter(p => p.totalQuantity > 0 || p.totalDividends > 0);
  
  const realizedGainsArray = Object.entries(gainsByMonth).map(([month, gain]) => ({
    month,
    gain
  })).sort((a, b) => b.month.localeCompare(a.month));

  return { activePositions, realizedGains: realizedGainsArray, sellMatches, realizedGainDetails };
};
