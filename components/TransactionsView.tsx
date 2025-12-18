
import React, { useState } from 'react';
import { Transaction, TransactionType, Country, AssetCategory } from '../types';

interface Props {
  transactions: Transaction[];
  onAdd: (tx: Transaction) => void;
  onUpdate: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

const TransactionsView: React.FC<Props> = ({ transactions, onAdd, onUpdate, onDelete }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Omit<Transaction, 'id'>>({
    date: new Date().toISOString().split('T')[0],
    ticker: '',
    broker: '',
    country: Country.BR,
    category: AssetCategory.VARIABLE,
    type: TransactionType.BUY,
    quantity: 0,
    unitPrice: 0,
    fees: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ ...formData, id: crypto.randomUUID() });
    setShowForm(false);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      ticker: '',
      broker: '',
      country: Country.BR,
      category: AssetCategory.VARIABLE,
      type: TransactionType.BUY,
      quantity: 0,
      unitPrice: 0,
      fees: 0
    });
  };

  const handleInlineChange = (id: string, field: keyof Transaction, value: any) => {
    const tx = transactions.find(t => t.id === id);
    if (tx) {
      onUpdate({ ...tx, [field]: value });
    }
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

  const getCurrencySymbol = (country: Country) => country === Country.USA ? 'US$' : 'R$';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Lançamentos Históricos</h2>
          <p className="text-xs text-slate-400">Os valores devem ser preenchidos na moeda local do ativo ({getCurrencySymbol(Country.BR)} ou {getCurrencySymbol(Country.USA)}).</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center gap-2 shadow-sm"
        >
          {showForm ? 'Fechar' : '+ Novo Lançamento'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-indigo-100 shadow-md animate-in slide-in-from-top-4 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Data</label>
              <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">País / Moeda</label>
              <select value={formData.country} onChange={e => setFormData({...formData, country: e.target.value as Country})} className="w-full p-2 border border-slate-200 rounded-lg font-bold bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500 transition-all">
                <option value={Country.BR}>🇧🇷 Brasil (R$)</option>
                <option value={Country.USA}>🇺🇸 EUA (US$)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Ativo / Título</label>
              <input type="text" required placeholder="PETR4, AAPL..." value={formData.ticker} onChange={e => setFormData({...formData, ticker: e.target.value.toUpperCase()})} className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Corretora</label>
              <input type="text" required placeholder="BTG, Avenue..." value={formData.broker} onChange={e => setFormData({...formData, broker: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Operação</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as TransactionType})} className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all">
                <option value={TransactionType.BUY}>Compra</option>
                <option value={TransactionType.SELL}>Venda</option>
                <option value={TransactionType.DIVIDEND}>Dividendo/Juros</option>
                <option value={TransactionType.BONUS}>Bonificação</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Qtd</label>
              <input type="number" step="any" required value={formData.quantity} onChange={e => setFormData({...formData, quantity: parseFloat(e.target.value) || 0})} className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Preço Un. ({getCurrencySymbol(formData.country)})</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-slate-400 font-bold text-xs">{getCurrencySymbol(formData.country)}</span>
                <input type="number" step="any" required value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: parseFloat(e.target.value) || 0})} className="w-full p-2 pl-10 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Taxas ({getCurrencySymbol(formData.country)})</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-slate-400 font-bold text-xs">{getCurrencySymbol(formData.country)}</span>
                <input type="number" step="any" value={formData.fees} onChange={e => setFormData({...formData, fees: parseFloat(e.target.value) || 0})} className="w-full p-2 pl-10 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" className="bg-emerald-600 text-white px-8 py-2 rounded-lg hover:bg-emerald-700 font-bold shadow-sm transition-all">Salvar Operação</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-widest border-b border-slate-200">
            <tr>
              <th className="px-4 py-4">Data</th>
              <th className="px-4 py-4">Ativo</th>
              <th className="px-4 py-4">País</th>
              <th className="px-4 py-4">Tipo</th>
              <th className="px-4 py-4">Qtd</th>
              <th className="px-4 py-4">Preço</th>
              <th className="px-4 py-4">Taxas</th>
              <th className="px-4 py-4 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <tr key={tx.id} className="group hover:bg-indigo-50/30 transition-colors">
                <td className="px-4 py-2">
                  <input 
                    type="date" 
                    value={tx.date} 
                    onChange={e => handleInlineChange(tx.id, 'date', e.target.value)}
                    className="bg-transparent border-none focus:ring-1 focus:ring-indigo-400 rounded px-1 w-full text-slate-600 text-xs"
                  />
                </td>
                <td className="px-4 py-2 font-bold">
                  <input 
                    type="text" 
                    value={tx.ticker} 
                    onChange={e => handleInlineChange(tx.id, 'ticker', e.target.value.toUpperCase())}
                    className="bg-transparent border-none focus:ring-1 focus:ring-indigo-400 rounded px-1 w-full font-bold text-slate-900"
                  />
                </td>
                <td className="px-4 py-2">
                  <select 
                    value={tx.country}
                    onChange={e => handleInlineChange(tx.id, 'country', e.target.value as Country)}
                    className="bg-transparent border-none focus:ring-1 focus:ring-indigo-400 rounded px-1 text-[10px] font-bold text-slate-500"
                  >
                    <option value={Country.BR}>BR</option>
                    <option value={Country.USA}>EUA</option>
                  </select>
                </td>
                <td className="px-4 py-2">
                  <select 
                    value={tx.type}
                    onChange={e => handleInlineChange(tx.id, 'type', e.target.value as TransactionType)}
                    className={`bg-transparent border-none focus:ring-1 focus:ring-indigo-400 rounded px-1 text-[10px] font-bold uppercase ${getTagStyle(tx.type)}`}
                  >
                    <option value={TransactionType.BUY}>Compra</option>
                    <option value={TransactionType.SELL}>Venda</option>
                    <option value={TransactionType.DIVIDEND}>Dividendo</option>
                    <option value={TransactionType.BONUS}>Bonificação</option>
                  </select>
                </td>
                <td className="px-4 py-2">
                  <input 
                    type="number" step="any"
                    value={tx.quantity} 
                    onChange={e => handleInlineChange(tx.id, 'quantity', parseFloat(e.target.value) || 0)}
                    className="bg-transparent border-none focus:ring-1 focus:ring-indigo-400 rounded px-1 w-full text-slate-700"
                  />
                </td>
                <td className="px-4 py-2">
                  <div className="flex items-center">
                    <span className="text-[10px] font-bold text-slate-400 mr-1">{getCurrencySymbol(tx.country)}</span>
                    <input 
                      type="number" step="any"
                      value={tx.unitPrice} 
                      onChange={e => handleInlineChange(tx.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                      className="bg-transparent border-none focus:ring-1 focus:ring-indigo-400 rounded px-1 w-full text-slate-700 font-medium"
                    />
                  </div>
                </td>
                <td className="px-4 py-2">
                  <div className="flex items-center">
                    <span className="text-[10px] font-bold text-slate-400 mr-1">{getCurrencySymbol(tx.country)}</span>
                    <input 
                      type="number" step="any"
                      value={tx.fees} 
                      onChange={e => handleInlineChange(tx.id, 'fees', parseFloat(e.target.value) || 0)}
                      className="bg-transparent border-none focus:ring-1 focus:ring-indigo-400 rounded px-1 w-full text-slate-500"
                    />
                  </div>
                </td>
                <td className="px-4 py-2 text-right">
                  <button onClick={() => onDelete(tx.id)} className="text-slate-300 hover:text-rose-600 transition-colors p-1 rounded hover:bg-rose-50">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionsView;
