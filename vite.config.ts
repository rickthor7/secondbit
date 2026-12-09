import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { generateGeminiInsights, type AIInsightsRequestPayload } from "./api/ai-insights.ts";
import {
  registerUserWithoutEmailConfirm,
  type RegisterRequestPayload,
} from "./api/register.ts";

function localServerApiPlugin(): Plugin {
  return {
    name: "secondbit-local-server-api",
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), "");

      const readJsonBody = (
        req: { on: (event: string, cb: (chunk: Buffer | string) => void) => void },
        handler: (body: unknown) => Promise<void>
      ) => {
        let rawBody = "";
        req.on("data", (chunk) => {
          rawBody += String(chunk);
        });
        req.on("end", () => {
          void handler(rawBody ? JSON.parse(rawBody) : {});
        });
      };

      server.middlewares.use("/api/ai-insights", (req, res, next) => {
        if (req.method !== "POST") {
          next();
          return;
        }
        readJsonBody(req, async (parsed) => {
          try {
            const payload = parsed as AIInsightsRequestPayload;
            const apiKey = env.GOOGLE_AI_API_KEY?.trim() || env.GEMINI_API_KEY?.trim() || "";
            const model = env.GOOGLE_AI_MODEL?.trim() || "gemini-3.5-flash-lite";
            const result = await generateGeminiInsights(payload, apiKey, model);
            res.statusCode = result.status;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(result.data));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: err instanceof Error ? err.message : "Invalid request" }));
          }
        });
      });

      server.middlewares.use("/api/register", (req, res, next) => {
        if (req.method !== "POST") {
          next();
          return;
        }
        readJsonBody(req, async (parsed) => {
          try {
            const payload = parsed as RegisterRequestPayload;
            const supabaseUrl = env.SUPABASE_URL?.trim() || env.VITE_SUPABASE_URL?.trim() || "";
            const serviceKey =
              env.SUPABASE_SECRET_KEY?.trim() || env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
            const result = await registerUserWithoutEmailConfirm(payload, supabaseUrl, serviceKey);
            res.statusCode = result.status;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(result.data));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: err instanceof Error ? err.message : "Invalid request" }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localServerApiPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
