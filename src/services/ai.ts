import type { SalesAnalysis } from "@/utils/salesAnalytics";
import type { Product } from "@/types";

export interface LiveGeminiInsight {
  id: string;
  tone: "positive" | "warning" | "neutral";
  icon: "trend" | "cart" | "clock" | "package" | "leaf";
  title: string;
  detail: string;
}

export interface LiveGeminiResult {
  ok: boolean;
  source?: "gemini";
  model?: string;
  summary?: string;
  surplusStrategy?: string;
  recommendedAction?: string;
  insights?: LiveGeminiInsight[];
  answer?: string;
  error?: string;
  code?: string;
}

export async function fetchLiveGeminiInsights(params: {
  umkmName?: string;
  umkmCategory?: string;
  analysis: SalesAnalysis;
  products: Product[];
  question?: string;
}): Promise<LiveGeminiResult> {
  const { umkmName, umkmCategory, analysis, products, question } = params;

  try {
    const response = await fetch("/api/ai-insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        umkmName,
        umkmCategory,
        academicSeasonLabel: analysis.factors.academicConfig.label,
        weatherLabel: `${analysis.factors.weatherConfig.label} (${analysis.factors.weatherConfig.temp})`,
        metrics: {
          revenue7d: analysis.totals.revenue,
          avgDailyRevenue: analysis.totals.avgDailyRevenue,
          orders7d: analysis.totals.orders,
          portions7d: analysis.totals.portions,
          surplus7d: analysis.totals.surplus,
          forecastRevenue: analysis.forecast.revenue,
          forecastSurplus: analysis.forecast.surplus,
          surplusRisk: analysis.surplusRisk,
          peakWindow: `${analysis.peakWindow.start}.00-${analysis.peakWindow.end}.00`,
        },
        products: products.map((p) => ({
          name: p.name,
          price: p.price,
          stock: p.stock,
          soldCount: p.soldCount,
          type: p.type,
        })),
        question,
      }),
    });

    const data = (await response.json()) as LiveGeminiResult & { error?: string; code?: string };
    if (!response.ok) {
      return {
        ok: false,
        error: data.error || `Gagal menghubungi layanan AI (${response.status})`,
        code: data.code,
      };
    }

    return {
      ok: true,
      source: data.source,
      model: data.model,
      summary: data.summary,
      surplusStrategy: data.surplusStrategy,
      recommendedAction: data.recommendedAction,
      insights: data.insights,
      answer: data.answer,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Koneksi ke server AI gagal.",
      code: "NETWORK_ERROR",
    };
  }
}
