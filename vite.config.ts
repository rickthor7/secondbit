import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { generateGeminiInsights, type AIInsightsRequestPayload } from "./api/ai-insights.ts";

function localAiApiPlugin(): Plugin {
  return {
    name: "secondbit-local-ai-api",
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), "");
      server.middlewares.use("/api/ai-insights", (req, res, next) => {
        if (req.method !== "POST") {
          next();
          return;
        }
        let rawBody = "";
        req.on("data", (chunk: Buffer | string) => {
          rawBody += String(chunk);
        });
        req.on("end", async () => {
          try {
            const payload = rawBody ? (JSON.parse(rawBody) as AIInsightsRequestPayload) : {};
            const apiKey = env.GOOGLE_AI_API_KEY?.trim() || env.GEMINI_API_KEY?.trim() || "";
            const model = env.GOOGLE_AI_MODEL?.trim() || "gemini-2.5-flash";
            const result = await generateGeminiInsights(payload, apiKey, model);
            res.statusCode = result.status;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(result.data));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : "Invalid request",
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localAiApiPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
