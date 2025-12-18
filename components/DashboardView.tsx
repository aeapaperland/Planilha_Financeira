
import React, { useEffect, useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Position, MonthlyRealizedGain, Country, AssetCategory, RealizedGainDetail } from '../types';
import { getMarketSummary } from '../services/geminiService';

interface Props {
  positions: Position[];
  realizedGains: MonthlyRealizedGain[];
  realizedGainDetails: RealizedGainDetail[];
  usdRate: number;
  onInspectTicker: (ticker: string) => void;
}

const DashboardView: React.FC<Props> = ({ positions, realizedGains, realizedGainDetails, usdRate, onInspectTicker }) => {
  const [insight, setInsight] = useState<string>("Carregando insights de mercado...");
  const [selectedMonth, setSelectedMonth] = useState<string>("Todos");
  
  const totalInvestedBRL = positions.reduce((acc, pos) => {
    const val = pos.totalInvested;
    return acc + (pos.country === Country.BR ? val : val * usdRate);
  }, 0);

  const totalDividendsBRL = positions.reduce((acc, pos) => {
    const val = pos.totalDividends;
    return acc + (pos.country === Country.BR ? val : val * usdRate);
  }, 0);

  // Consolidação de Lucro Realizado em BRL para o KPI
  const totalRealizedGainBRL = realizedGainDetails.reduce((acc, detail) => {
    const gain = detail.country === Country.BR ? detail.gain : detail.gain * usdRate;
    return acc + gain;
  }, 0);

  const totalRealizedCostBRL = realizedGainDetails.reduce((acc, detail) => {
    const cost = detail.country === Country.BR ? detail.costBasis : detail.costBasis * usdRate;
    return acc + cost;
  }, 0);

  const totalRealizedROI = totalRealizedCostBRL > 0 ? (totalRealizedGainBRL / totalRealizedCostBRL) * 100 : 0;

  const categoryData = Object.values(AssetCategory).map(cat => ({
    name: cat,
    value: positions
      .filter(p => p.category === cat)
      .reduce((a, b) => a + (b.country === Country.USA ? b.totalInvested * usdRate : b.totalInvested), 0)
  })).filter(d => d.value > 0);

  const brTickerData = positions
    .filter(p => p.country === Country.BR && p.totalQuantity > 0)
    .map(p => ({
      name: p.ticker,
      value: p.totalInvested
    }))
    .sort((a, b) => b.value - a.value);

  const usTickerData = positions
    .filter(p => p.country === Country.USA && p.totalQuantity > 0)
    .map(p => ({
      name: p.ticker,
      value: p.totalInvested * usdRate
    }))
    .sort((a, b) => b.value - a.value);

  const uniqueMonths = useMemo(() => {
    const months = Array.from(new Set(realizedGainDetails.map(d => d.month)));
    return months.sort((a, b) => b.localeCompare(a));
  }, [realizedGainDetails]);

  const filteredGainDetails = useMemo(() => {
    if (selectedMonth === "Todos") return realizedGainDetails;
    return realizedGainDetails.filter(d => d.month === selectedMonth);
  }, [selectedMonth, realizedGainDetails]);

  // Cálculos do Footer da Tabela Filtrada
  const filteredTotals = useMemo(() => {
    const gainBRL = filteredGainDetails.reduce((acc, d) => acc + (d.country === Country.BR ? d.gain : d.gain * usdRate), 0);
    const costBRL = filteredGainDetails.reduce((acc, d) => acc + (d.country === Country.BR ? d.costBasis : d.costBasis * usdRate), 0);
    const roi = costBRL > 0 ? (gainBRL / costBRL) * 100 : 0;
    return { gainBRL, roi };
  }, [filteredGainDetails, usdRate]);

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];

  useEffect(() => {
    const tickers = positions
      .filter(p => p.totalQuantity > 0 && p.category === AssetCategory.VARIABLE)
      .map(p => p.ticker);
    if (tickers.length > 0) {
      getMarketSummary(tickers).then(setInsight);
    }
  }, [positions]);

  const formatCurrency = (value: number, country: Country) => {
    if (country === Country.BR) {
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    }
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl border border-slate-700 text-xs">
          <p className="font-bold border-b border-slate-700 pb-1 mb-1">{payload[0].name}</p>
          <p>Peso na Carteira: {((payload[0].value / totalInvestedBRL) * 100).toFixed(2)}%</p>
          <p className="text-indigo-300">Valor (Consolidado R$): {payload[0].value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Patrimônio Global (R$)</p>
          <h3 className="text-xl font-bold text-slate-900">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalInvestedBRL)}
          </h3>
          <div className="mt-2 text-[10px] text-slate-400">Conversão EUA via PTAX: R$ {usdRate.toFixed(2)}</div>
        </div>
        
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Lucro Realizado (R$)</p>
          <div className="flex items-baseline gap-2">
            <h3 className={`text-xl font-bold ${totalRealizedGainBRL >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalRealizedGainBRL)}
            </h3>
            <span className={`text-xs font-bold ${totalRealizedROI >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              ({totalRealizedROI >= 0 ? '+' : ''}{totalRealizedROI.toFixed(1)}%)
            </span>
          </div>
          <div className="mt-2 text-[10px] text-slate-400">ROI Total sobre vendas em R$</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Renda Passiva (R$)</p>
          <h3 className="text-xl font-bold text-amber-600">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalDividendsBRL)}
          </h3>
          <div className="mt-2 text-[10px] text-slate-400">Dividendos e Juros convertidos</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Exposição Cambial</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-lg font-bold text-indigo-600">
              {((positions.filter(p => p.country === Country.USA).reduce((a, b) => a + b.totalInvested * usdRate, 0) / totalInvestedBRL) * 100).toFixed(1)}%
            </span>
            <span className="text-[10px] text-slate-400 font-medium uppercase">em Dólar</span>
          </div>
        </div>
      </div>

      {/* Gráficos de Concentração */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-1">Carteira Brasil</h4>
          <p className="text-[10px] text-slate-400 mb-4 uppercase tracking-wider">Distribuição em R$</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={brTickerData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {brTickerData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-1">Carteira EUA</h4>
          <p className="text-[10px] text-slate-400 mb-4 uppercase tracking-wider">Distribuição em US$ (Pesos em R$)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={usTickerData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {usTickerData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 3) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Lucros Realizados com Filtro */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <div>
            <h4 className="font-bold text-slate-800">Tabela de Lucros Realizados</h4>
            <p className="text-[10px] text-slate-400 uppercase font-medium">Histórico de vendas e ganhos de capital</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Filtrar Mês:</label>
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="text-xs border border-slate-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
              >
                <option value="Todos">Todos os meses</option>
                {uniqueMonths.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-widest">
              <tr>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Ativo</th>
                <th className="px-6 py-4">Qtd</th>
                <th className="px-6 py-4">Custo Base</th>
                <th className="px-6 py-4">Margem (%)</th>
                <th className="px-6 py-4 text-right">Resultado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredGainDetails.length > 0 ? filteredGainDetails.map((detail) => {
                const marginPercent = (detail.gain / detail.costBasis) * 100;
                return (
                  <tr key={detail.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500 text-xs">{detail.date}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">{detail.ticker}</td>
                    <td className="px-6 py-4 text-slate-600">{detail.quantity.toFixed(2)}</td>
                    <td className="px-6 py-4 text-slate-500">{formatCurrency(detail.costBasis, detail.country)}</td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-1 font-bold ${detail.gain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {detail.gain >= 0 ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>
                        )}
                        {marginPercent.toFixed(2)}%
                      </div>
                    </td>
                    <td className={`px-6 py-4 text-right font-bold ${detail.gain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {formatCurrency(detail.gain, detail.country)}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-400 italic">Nenhum lucro realizado para este período.</td>
                </tr>
              )}
            </tbody>
            {filteredGainDetails.length > 0 && (
              <tfoot className="bg-slate-50/50 font-bold">
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-right text-slate-500 uppercase text-[10px]">Total Consolidado (R$):</td>
                  <td className={`px-6 py-4 ${filteredTotals.roi >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {filteredTotals.roi.toFixed(2)}% (ROI Médio)
                  </td>
                  <td className={`px-6 py-4 text-right ${filteredTotals.gainBRL >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(filteredTotals.gainBRL)}
                  </td>
                </tr>
                {selectedMonth !== "Todos" && (
                  <tr className="border-t border-slate-200">
                    <td colSpan={4} className="px-6 py-2 text-right text-slate-400 uppercase text-[8px]">Total na Moeda Local ({filteredGainDetails[0].country}):</td>
                    <td colSpan={2} className="px-6 py-2 text-right text-slate-600 text-xs">
                      {formatCurrency(filteredGainDetails.reduce((a,b) => a + b.gain, 0), filteredGainDetails[0].country)}
                    </td>
                  </tr>
                )}
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-4">Alocação por Classe</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={0} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-4">Evolução de Lucros Mensais (Consolidado R$)</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={realizedGains}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="gain" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Insights da IA */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-xl shadow-lg border border-slate-700">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></div>
          <h4 className="font-bold text-indigo-300 uppercase tracking-wider text-xs">Gemini Market Insights</h4>
        </div>
        <p className="text-slate-300 leading-relaxed text-sm italic">
          "{insight}"
        </p>
      </div>

      {/* Tabela de Ativos - Valores na Moeda de Origem */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <div>
            <h4 className="font-bold text-slate-800">Saldos Atuais em Carteira</h4>
            <p className="text-[10px] text-slate-400 uppercase font-medium">Valores exibidos na moeda local do ativo</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-widest">
              <tr>
                <th className="px-6 py-4">Ativo</th>
                <th className="px-6 py-4">Moeda</th>
                <th className="px-6 py-4">Saldo</th>
                <th className="px-6 py-4">Custo Médio</th>
                <th className="px-6 py-4">Total Investido</th>
                <th className="px-6 py-4">Rendimentos</th>
                <th className="px-6 py-4 text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {positions.map((pos, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <button onClick={() => onInspectTicker(pos.ticker)} className="font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                      {pos.ticker}
                      <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    </button>
                  </td>
                  <td className="px-6 py-4 font-bold text-[10px] text-slate-400">
                    {pos.country === Country.BR ? 'BRL (R$)' : 'USD (US$)'}
                  </td>
                  <td className="px-6 py-4 font-medium">{pos.totalQuantity.toFixed(2)}</td>
                  <td className="px-6 py-4 text-slate-500">
                    {formatCurrency(pos.averagePrice, pos.country)}
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900">
                    {formatCurrency(pos.totalInvested, pos.country)}
                  </td>
                  <td className="px-6 py-4 text-emerald-600 font-medium">
                    {formatCurrency(pos.totalDividends, pos.country)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => onInspectTicker(pos.ticker)} className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-tighter">
                      Ver Detalhes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
