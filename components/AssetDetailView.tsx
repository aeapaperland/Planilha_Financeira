
import React, { useState } from 'react';
import { Transaction, Position, TransactionType, Country, MatchedLot } from '../types';

interface Props {
  ticker: string;
  transactions: Transaction[];
  position: Position | undefined;
  onBack: () => void;
  usdRate: number;
  sellMatches: Record<string, MatchedLot[]>;
}

const AssetDetailView: React.FC<Props> = ({ ticker, transactions, position, onBack, usdRate, sellMatches }) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  
  const assetTx = transactions
    .filter(t => t.ticker === ticker)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const country = position?.country || Country.BR;
  const isUS = country === Country.USA;

  const formatValue = (val: number) => {
    if (isUS) {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
    }
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const getTagStyle = (type: TransactionType) => {
    switch(type) {
      case TransactionType.BUY: return 'bg-indigo-100 text-indigo-700';
      case TransactionType.SELL: return 'bg-rose-100 text-rose-700';
      case TransactionType.DIVIDEND: return 'bg-amber-100 text-amber-700';
      case TransactionType.BONUS: return 'bg-purple-100 text-purple-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  // Cálculo de saldo acumulado para a tabela
  let runningQty = 0;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-4 mb-2">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-600"
          title="Voltar"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            {ticker} 
            <span className={`text-[10px] px-2 py-1 rounded bg-slate-900 text-white font-bold uppercase tracking-widest`}>
              {isUS ? 'ATIVO EUA (US$)' : 'ATIVO BRASIL (R$)'}
            </span>
          </h2>
          <p className="text-slate-500 text-sm">Histórico e auditoria em moeda local ({isUS ? 'Dólar' : 'Real'})</p>
        </div>
      </div>

      {/* KPI Cards Específicos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Posição Atual</p>
          <h3 className="text-xl font-bold text-slate-900">{position?.totalQuantity.toFixed(2)} unidades</h3>
          <p className="text-xs text-slate-500 mt-1">Custo Médio: {formatValue(position?.averagePrice || 0)}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Custo Total Aportado</p>
          <h3 className="text-xl font-bold text-indigo-600">
            {formatValue(position?.totalInvested || 0)}
          </h3>
          <p className="text-xs text-slate-500 mt-1">Patrimônio investido no ativo</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Rendimentos Acumulados</p>
          <h3 className="text-xl font-bold text-amber-600">
            {formatValue(position?.totalDividends || 0)}
          </h3>
          <p className="text-xs text-slate-500 mt-1">Renda passiva gerada (Líquida)</p>
        </div>
      </div>

      {/* Tabela de Histórico */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <div>
            <h4 className="font-bold text-slate-800">Timeline de Transações</h4>
            <p className="text-[10px] text-slate-400 uppercase font-medium">Clique nas vendas para ver a composição do custo base (FIFO)</p>
          </div>
          <span className="text-[10px] bg-indigo-50 text-indigo-600 font-bold px-2 py-1 rounded">MOEDA: {isUS ? 'USD' : 'BRL'}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-separate border-spacing-0">
            <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-bold tracking-widest sticky top-0">
              <tr>
                <th className="px-6 py-4 border-b border-slate-100">Data</th>
                <th className="px-6 py-4 border-b border-slate-100">Corretora</th>
                <th className="px-6 py-4 border-b border-slate-100">Operação</th>
                <th className="px-6 py-4 border-b border-slate-100">Qtd</th>
                <th className="px-6 py-4 border-b border-slate-100">Saldo Acum.</th>
                <th className="px-6 py-4 border-b border-slate-100">Preço Unit.</th>
                <th className="px-6 py-4 border-b border-slate-100 text-right">Financeiro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assetTx.map((tx, idx) => {
                const isSell = tx.type === TransactionType.SELL;
                const matches = sellMatches[tx.id] || [];
                const isExpanded = expandedRow === tx.id;
                
                if (tx.type === TransactionType.BUY || tx.type === TransactionType.BONUS) runningQty += tx.quantity;
                if (tx.type === TransactionType.SELL) runningQty -= tx.quantity;
                
                const financialVal = tx.quantity * tx.unitPrice;

                return (
                  <React.Fragment key={tx.id}>
                    <tr 
                      onClick={() => isSell && setExpandedRow(isExpanded ? null : tx.id)}
                      className={`${isSell ? 'cursor-pointer hover:bg-slate-50 transition-colors' : ''} ${isExpanded ? 'bg-slate-50' : ''}`}
                    >
                      <td className="px-6 py-4 font-mono text-slate-500">{tx.date}</td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{tx.broker}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase flex items-center gap-1 w-fit ${getTagStyle(tx.type)}`}>
                          {tx.type}
                          {isSell && (
                            <svg className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">
                        {tx.type !== TransactionType.DIVIDEND ? tx.quantity.toFixed(2) : '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-400 italic">
                        {tx.type !== TransactionType.DIVIDEND ? runningQty.toFixed(2) : '-'}
                      </td>
                      <td className="px-6 py-4">{formatValue(tx.unitPrice)}</td>
                      <td className="px-6 py-4 text-right font-bold text-slate-900">
                        {formatValue(financialVal)}
                      </td>
                    </tr>
                    
                    {/* Sell Breakdown Row */}
                    {isSell && isExpanded && (
                      <tr className="bg-slate-50 animate-in fade-in duration-300">
                        <td colSpan={7} className="px-10 py-4">
                          <div className="bg-white rounded-lg border border-slate-200 shadow-inner overflow-hidden">
                            <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex justify-between items-center">
                              <span className="text-[10px] font-bold text-slate-600 uppercase">Composição do Custo Base (FIFO)</span>
                              <span className="text-[10px] font-medium text-slate-400">Rastreabilidade de Lotes</span>
                            </div>
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="text-slate-400 font-bold border-b border-slate-100">
                                  <th className="px-4 py-2 text-left">Data de Compra</th>
                                  <th className="px-4 py-2 text-left">Qtd Consumida</th>
                                  <th className="px-4 py-2 text-left">Preço Compra</th>
                                  <th className="px-4 py-2 text-right">Custo Base Parcial</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50">
                                {matches.map((m, mIdx) => (
                                  <tr key={mIdx}>
                                    <td className="px-4 py-2 font-mono text-slate-500">{m.buyDate}</td>
                                    <td className="px-4 py-2 text-slate-700">{m.quantity.toFixed(2)}</td>
                                    <td className="px-4 py-2 text-slate-700">{formatValue(m.buyPrice)}</td>
                                    <td className="px-4 py-2 text-right font-medium text-slate-900">{formatValue(m.costBasis)}</td>
                                  </tr>
                                ))}
                                <tr className="bg-indigo-50/30">
                                  <td colSpan={3} className="px-4 py-2 text-right font-bold text-slate-600 uppercase tracking-tighter">Custo Total de Aquisição:</td>
                                  <td className="px-4 py-2 text-right font-black text-indigo-700">
                                    {formatValue(matches.reduce((acc, curr) => acc + curr.costBasis, 0))}
                                  </td>
                                </tr>
                                <tr className="bg-white">
                                  <td colSpan={3} className="px-4 py-2 text-right font-bold text-slate-600 uppercase tracking-tighter">Lucro/Prejuízo Realizado:</td>
                                  <td className={`px-4 py-2 text-right font-black ${ (financialVal - tx.fees - matches.reduce((acc, curr) => acc + curr.costBasis, 0)) >= 0 ? 'text-emerald-600' : 'text-rose-600' }`}>
                                    {formatValue(financialVal - tx.fees - matches.reduce((acc, curr) => acc + curr.costBasis, 0))}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AssetDetailView;
