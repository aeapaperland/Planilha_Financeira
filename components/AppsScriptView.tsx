
import React, { useState } from 'react';

const AppsScriptView: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const gasCode = `/**
 * @OnlyCurrentDoc
 * Sistema de Gestão Financeira Global v5.0 - BONIFICAÇÕES SUPORTADAS
 * Atualização automática em tempo real.
 */

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('📊 Meu Painel')
    .addItem('Atualizar Dashboard Agora', 'updateDashboard')
    .addItem('Gerar Relatório Fiscal', 'generateTaxReport')
    .addSeparator()
    .addItem('Limpar Dados', 'clearAllData')
    .addToUi();
}

/**
 * Gatilho que detecta edições e atualiza os cálculos automaticamente.
 */
function onEdit(e) {
  const range = e.range;
  const sheet = range.getSheet();
  if (sheet.getName() === 'Lancamentos') {
    updateDashboard();
  }
}

function updateDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetLanc = ss.getSheetByName('Lancamentos');
  const sheetDash = ss.getSheetByName('Dashboard') || ss.insertSheet('Dashboard');
  
  if (!sheetLanc) return;

  const data = sheetLanc.getDataRange().getValues();
  data.shift(); // remove cabeçalhos
  
  const positions = {}; 
  const monthlyGains = {}; 
  const totalDividends = { amount: 0 };

  data.forEach(row => {
    // Ordem esperada: Data, Ativo, Corretora, País, Categoria, Tipo, Qtd, Preço, Taxas
    const [date, ticker, broker, country, category, type, qty, price, fees] = row;
    if (!ticker || isNaN(qty)) return;

    const key = country + ":" + ticker;
    if (!positions[key]) {
      positions[key] = { qty: 0, avgPrice: 0, country, category, ticker, dividends: 0 };
    }

    const pos = positions[key];
    const dateObj = new Date(date);
    const monthKey = Utilities.formatDate(dateObj, "GMT-3", "yyyy-MM");

    if (type === 'Compra' || type === 'Bonificação') {
      const currentCost = (pos.qty * pos.avgPrice);
      const newCost = (qty * price) + fees;
      pos.qty += qty;
      pos.avgPrice = (currentCost + newCost) / pos.qty;
    } else if (type === 'Venda') {
      const profit = (price - pos.avgPrice) * qty - fees;
      monthlyGains[monthKey] = (monthlyGains[monthKey] || 0) + profit;
      pos.qty -= qty;
    } else if (type === 'Dividendo') {
      const divVal = (qty * price) - fees;
      pos.dividends += divVal;
      totalDividends.amount += divVal;
    }
  });

  renderDashboard(sheetDash, positions, monthlyGains, totalDividends.amount);
}

function renderDashboard(sheet, positions, monthlyGains, totalDiv) {
  sheet.getRange("A1:Z100").clear();
  sheet.getRange("A1").setValue("DASHBOARD LIVE ENGINE").setFontSize(16).setFontWeight("bold").setFontColor("#1e293b");
  sheet.getRange("H1").setValue("RENDIMENTOS TOTAIS").setFontWeight("bold").setFontColor("#d97706");
  sheet.getRange("H2").setValue(totalDiv).setNumberFormat("[$R$ ]#,##0.00").setFontSize(14).setFontColor("#d97706");

  const headers = [["Ticker", "País", "Categoria", "Saldo", "Custo Médio", "Total Investido", "Rendimentos", "Preço Atual"]];
  sheet.getRange(3, 1, 1, 8).setValues(headers).setBackground("#1e293b").setFontColor("white").setFontWeight("bold");

  let currentRow = 4;
  Object.values(positions).forEach(pos => {
    if (pos.qty <= 0 && pos.dividends <= 0) return;
    
    let tickerFormula = pos.country === 'BR' ? 'BVMF:' + pos.ticker : pos.ticker;
    let currentPriceFormula = pos.category === 'Renda Variável' ? '=GOOGLEFINANCE("' + tickerFormula + '")' : pos.avgPrice;
    
    sheet.getRange(currentRow, 1, 1, 8).setValues([[
      pos.ticker, 
      pos.country, 
      pos.category,
      pos.qty, 
      pos.avgPrice, 
      (pos.qty * pos.avgPrice),
      pos.dividends,
      currentPriceFormula
    ]]);
    currentRow++;
  });

  if (currentRow > 4) {
    sheet.getRange(4, 5, currentRow - 4, 4).setNumberFormat("[$R$ ]#,##0.00");
    sheet.getRange(4, 1, currentRow - 4, 8).setBorder(true, true, true, true, true, true);
  }
}
`;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Google Apps Script (v5.0 - Bonus Support)</h2>
            <p className="text-sm text-slate-500 font-medium">Suporte nativo a Bonificações no Sheets.</p>
          </div>
          <button onClick={() => { navigator.clipboard.writeText(gasCode); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-indigo-700 transition-all">
            {copied ? '✓ Copiado!' : 'Copiar Código'}
          </button>
        </div>
        <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto shadow-inner">
          <pre className="text-xs mono text-indigo-300 whitespace-pre leading-relaxed">{gasCode}</pre>
        </div>
      </div>
    </div>
  );
};

export default AppsScriptView;
