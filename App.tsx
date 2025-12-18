
import React, { useState, useMemo } from 'react';
import { Transaction, Country, TransactionType, AssetCategory } from './types';
import { calculateConsolidatedData } from './services/investmentEngine';
import DashboardView from './components/DashboardView';
import TransactionsView from './components/TransactionsView';
import AppsScriptView from './components/AppsScriptView';
import AssetDetailView from './components/AssetDetailView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dash' | 'tx' | 'gas'>('dash');
  const [inspectedTicker, setInspectedTicker] = useState<string | null>(null);
  const [usdRate] = useState(5.45); 
  
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: '1', date: '2023-01-10', ticker: 'VALE3', broker: 'BTG', country: Country.BR, category: AssetCategory.VARIABLE, type: TransactionType.BUY, quantity: 100, unitPrice: 70.50, fees: 5.00 },
    { id: '2', date: '2023-03-15', ticker: 'AAPL', broker: 'Avenue', country: Country.USA, category: AssetCategory.VARIABLE, type: TransactionType.BUY, quantity: 10, unitPrice: 150.00, fees: 1.50 },
    { id: '3', date: '2023-05-20', ticker: 'VALE3', broker: 'BTG', country: Country.BR, category: AssetCategory.VARIABLE, type: TransactionType.SELL, quantity: 50, unitPrice: 85.00, fees: 4.50 },
    { id: '6', date: '2023-08-01', ticker: 'CDB INTER 110%', broker: 'INTER', country: Country.BR, category: AssetCategory.FIXED, type: TransactionType.BUY, quantity: 1000, unitPrice: 1.00, fees: 0.00 },
    { id: '7', date: '2023-09-01', ticker: 'CDB INTER 110%', broker: 'INTER', country: Country.BR, category: AssetCategory.FIXED, type: TransactionType.DIVIDEND, quantity: 1000, unitPrice: 0.015, fees: 0.00 },
    { id: '8', date: '2023-10-01', ticker: 'TESOURO SELIC 2029', broker: 'BTG', country: Country.BR, category: AssetCategory.FIXED, type: TransactionType.BUY, quantity: 2.5, unitPrice: 14200.00, fees: 0.00 },
    { id: '9', date: '2023-11-10', ticker: 'MSFT', broker: 'Schwab', country: Country.USA, category: AssetCategory.VARIABLE, type: TransactionType.BUY, quantity: 5, unitPrice: 350.00, fees: 0.00 },
  ]);

  const { activePositions, realizedGains, sellMatches, realizedGainDetails } = useMemo(() => 
    calculateConsolidatedData(transactions, usdRate), 
    [transactions, usdRate]
  );

  const addTransaction = (tx: Transaction) => setTransactions(prev => [...prev, tx]);
  const updateTransaction = (tx: Transaction) => setTransactions(prev => prev.map(t => t.id === tx.id ? tx : t));
  const deleteTransaction = (id: string) => setTransactions(prev => prev.filter(t => t.id !== id));

  const handleInspectTicker = (ticker: string) => {
    setInspectedTicker(ticker);
    setActiveTab('dash');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col sticky top-0 h-auto md:h-screen p-6 shadow-2xl z-10">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight">Finance<span className="text-indigo-400">Engine</span></h1>
        </div>

        <nav className="flex-1 space-y-2">
          <button onClick={() => { setActiveTab('dash'); setInspectedTicker(null); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'dash' && !inspectedTicker ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            Dashboard
          </button>
          <button onClick={() => { setActiveTab('tx'); setInspectedTicker(null); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'tx' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 00-2-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            Lançamentos
          </button>
          <button onClick={() => { setActiveTab('gas'); setInspectedTicker(null); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'gas' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
            Automação
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="animate-in fade-in slide-in-from-left-4 duration-500">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {inspectedTicker ? `Detalhamento: ${inspectedTicker}` : activeTab === 'dash' ? 'Visão Consolidada' : activeTab === 'tx' ? 'Gestão de Ativos' : 'Integração Google Sheets'}
            </h2>
            <p className="text-slate-500 font-medium">Análise granular e tempo real da sua saúde financeira.</p>
          </div>
          <div className="px-4 py-2 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-xl border border-indigo-100 flex items-center gap-2 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
            USD/BRL: {usdRate.toFixed(2)}
          </div>
        </header>

        <div className="max-w-7xl mx-auto">
          {activeTab === 'dash' && (
            inspectedTicker ? (
              <AssetDetailView 
                ticker={inspectedTicker} 
                transactions={transactions} 
                position={activePositions.find(p => p.ticker === inspectedTicker)}
                onBack={() => setInspectedTicker(null)}
                usdRate={usdRate}
                sellMatches={sellMatches}
              />
            ) : (
              <DashboardView 
                positions={activePositions} 
                realizedGains={realizedGains} 
                realizedGainDetails={realizedGainDetails}
                usdRate={usdRate} 
                onInspectTicker={handleInspectTicker}
              />
            )
          )}
          {activeTab === 'tx' && (
            <TransactionsView 
              transactions={transactions} 
              onAdd={addTransaction} 
              onUpdate={updateTransaction}
              onDelete={deleteTransaction} 
            />
          )}
          {activeTab === 'gas' && <AppsScriptView />}
        </div>
      </main>
    </div>
  );
};

export default App;
