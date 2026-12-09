export interface AIInsightsRequestPayload {
  umkmName?: string;
  umkmCategory?: string;
  academicSeasonLabel?: string;
  weatherLabel?: string;
  metrics?: {
    revenue7d?: number;
    avgDailyRevenue?: number;
    orders7d?: number;
    portions7d?: number;
    surplus7d?: number;
    forecastRevenue?: number;
    forecastSurplus?: number;
    surplusRisk?: string;
    peakWindow?: string;
  };
  products?: Array<{
    name: string;
    price: number;
    stock: number;
    soldCount: number;
    type: string;
  }>;
  question?: string;
}

export interface GeminiInsightItem {
  id: string;
  tone: "positive" | "warning" | "neutral";
  icon: "trend" | "cart" | "clock" | "package" | "leaf";
  title: string;
  detail: string;
}

export interface AIInsightsSuccessResponse {
  source: "gemini";
  model: string;
  summary: string;
  surplusStrategy: string;
  recommendedAction: string;
  insights: GeminiInsightItem[];
  answer?: string;
}

function formatIdr(value: number): string {
  return `Rp${Math.round(value).toLocaleString("id-ID")}`;
}

export async function generateGeminiInsights(
  payload: AIInsightsRequestPayload,
  apiKey: string,
  model = "gemini-3.5-flash-lite"
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      data: {
        error: "GOOGLE_AI_API_KEY belum dikonfigurasi di server.",
        code: "MISSING_API_KEY",
      },
    };
  }

  const umkmName = payload.umkmName?.trim() || "Mitra UMKM SecondBit";
  const category = payload.umkmCategory?.trim() || "Kuliner Lokal";
  const academic = payload.academicSeasonLabel?.trim() || "Kuliah Reguler";
  const weather = payload.weatherLabel?.trim() || "Cerah";
  const metrics = payload.metrics ?? {};
  const products = Array.isArray(payload.products) ? payload.products.slice(0, 12) : [];
  const question = payload.question?.trim();

  const productSummary =
    products.length > 0
      ? products
          .map(
            (p) =>
              `- ${p.name} (${p.type}): harga ${formatIdr(p.price)}, stok ${p.stock} porsi, terjual ${p.soldCount}`
          )
          .join("\n")
      : "- Belum ada data produk terdaftar";

  const systemInstruction = `Kamu adalah Asisten AI Strategi Bisnis & Food Rescue untuk platform SecondBit (marketplace UMKM kuliner & penyelamatan surplus makanan di sekitar kampus UNESA Ketintang, Surabaya).
Berikan analisis yang konkret, berbasis angka yang diberikan, berbahasa Indonesia natural dan ramah untuk pelaku UMKM, serta fokus menjaga margin keuntungan (hindari kanibalisasi harga menu reguler).
Balas WAJIB dalam format JSON valid tanpa markdown fence, sesuai skema berikut:
{
  "summary": "Ringkasan eksekutif 1-2 kalimat tentang kondisi toko dan proyeksi besok",
  "surplusStrategy": "Strategi spesifik penyelamatan surplus / bundling (1-2 kalimat)",
  "recommendedAction": "1 aksi prioritas paling berdampak yang bisa dilakukan hari ini",
  "insights": [
    {
      "id": "ai-1",
      "tone": "positive | warning | neutral",
      "icon": "trend | cart | clock | package | leaf",
      "title": "Judul singkat insight (maks 9 kata)",
      "detail": "Penjelasan taktis dengan angka konkret (1-2 kalimat)"
    }
  ]${question ? ',\n  "answer": "Jawaban langsung, praktis, dan terukur untuk pertanyaan pemilik UMKM"' : ""}
}
Sertakan tepat 3 item di array "insights" dengan tone dan icon yang sesuai.`;

  const userPrompt = `Data Toko UMKM:
- Nama Toko: ${umkmName} (${category})
- Kondisi Kampus UNESA: ${academic}
- Prakiraan Cuaca Surabaya: ${weather}

Metrik 7 Hari Terakhir & Proyeksi:
- Omzet 7 hari: ${formatIdr(Number(metrics.revenue7d ?? 0))} (rata-rata ${formatIdr(Number(metrics.avgDailyRevenue ?? 0))}/hari)
- Total pesanan: ${Number(metrics.orders7d ?? 0)}, Total porsi terjual: ${Number(metrics.portions7d ?? 0)}
- Total surplus tercatat: ${Number(metrics.surplus7d ?? 0)} porsi
- Jam tersibuk: ${metrics.peakWindow || "11.00-13.00"}
- Proyeksi omzet besok: ${formatIdr(Number(metrics.forecastRevenue ?? 0))}
- Proyeksi surplus besok: ${Number(metrics.forecastSurplus ?? 0)} porsi (Risiko: ${metrics.surplusRisk || "sedang"})

Daftar Menu & Stok Saat Ini:
${productSummary}
${question ? `\nPertanyaan Spesifik Pemilik UMKM:\n"${question}"` : ""}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 1024,
          responseMimeType: "application/json",
        },
      }),
    });

    const raw = (await response.json()) as {
      error?: { message?: string };
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string; thought?: boolean }> };
      }>;
    };

    if (!response.ok) {
      const errMsg = raw.error?.message || "Permintaan ke Google AI API gagal.";
      if (
        model !== "gemini-3.5-flash-lite" &&
        (response.status === 404 || errMsg.toLowerCase().includes("no longer available"))
      ) {
        return generateGeminiInsights(payload, apiKey, "gemini-3.5-flash-lite");
      }
      return {
        ok: false,
        status: response.status,
        data: {
          error: errMsg,
          code: "GEMINI_API_ERROR",
        },
      };
    }

    const parts = raw.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("")
      .trim();
    if (!text) {
      return {
        ok: false,
        status: 502,
        data: {
          error: "Respons kosong dari Google Gemini API.",
          code: "EMPTY_GEMINI_RESPONSE",
        },
      };
    }

    const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as Partial<AIInsightsSuccessResponse>;

    const validTones = new Set(["positive", "warning", "neutral"]);
    const validIcons = new Set(["trend", "cart", "clock", "package", "leaf"]);

    const insights: GeminiInsightItem[] = Array.isArray(parsed.insights)
      ? parsed.insights.slice(0, 4).map((item, idx) => ({
          id: String(item.id || `ai-${idx + 1}`),
          tone: validTones.has(String(item.tone)) ? (item.tone as GeminiInsightItem["tone"]) : "neutral",
          icon: validIcons.has(String(item.icon)) ? (item.icon as GeminiInsightItem["icon"]) : "trend",
          title: String(item.title || "Rekomendasi Strategi"),
          detail: String(item.detail || ""),
        }))
      : [];

    return {
      ok: true,
      status: 200,
      data: {
        source: "gemini",
        model,
        summary: String(parsed.summary || ""),
        surplusStrategy: String(parsed.surplusStrategy || ""),
        recommendedAction: String(parsed.recommendedAction || ""),
        insights,
        ...(parsed.answer ? { answer: String(parsed.answer) } : {}),
      },
    };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      data: {
        error: err instanceof Error ? err.message : "Gagal memproses AI insights.",
        code: "INTERNAL_ERROR",
      },
    };
  }
}

interface VercelRequestLike {
  method?: string;
  body?: unknown;
  on?: (event: string, cb: (chunk: string) => void) => void;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (body: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (res.setHeader) {
    res.setHeader("Content-Type", "application/json");
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Gunakan POST." });
  }

  let body: AIInsightsRequestPayload = {};
  if (req.body && typeof req.body === "object") {
    body = req.body as AIInsightsRequestPayload;
  } else if (typeof req.body === "string") {
    try {
      body = JSON.parse(req.body) as AIInsightsRequestPayload;
    } catch {
      return res.status(400).json({ error: "Format JSON tidak valid." });
    }
  }

  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const apiKey =
    proc?.env?.GOOGLE_AI_API_KEY?.trim() || proc?.env?.GEMINI_API_KEY?.trim() || "";
  const model = proc?.env?.GOOGLE_AI_MODEL?.trim() || "gemini-3.5-flash-lite";

  const result = await generateGeminiInsights(body, apiKey, model);
  return res.status(result.status).json(result.data);
}
