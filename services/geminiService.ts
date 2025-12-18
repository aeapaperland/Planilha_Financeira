
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const getMarketSummary = async (tickers: string[]) => {
  if (!process.env.API_KEY || tickers.length === 0) return "Configure sua API Key para insights inteligentes.";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analise brevemente esta carteira de investimentos (tickers: ${tickers.join(", ")}). 
      Dê uma perspectiva macroeconômica rápida para 2024 focando em Brasil e EUA. Máximo 3 parágrafos.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao carregar insights de mercado.";
  }
};

// Mock function for simulating GoogleFinance prices in the React Dashboard
export const getMockPrice = (ticker: string, country: string) => {
  const base = ticker.length * 10 + 50;
  return base + (Math.random() * 10 - 5);
};
