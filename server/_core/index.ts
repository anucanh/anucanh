import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { invokeLLM } from "./llm";

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });

  app.post("/api/ai/coach", async (req, res) => {
    const { competition, profile, request } = req.body ?? {};
    if (!competition || !profile) {
      res.status(400).json({ error: "competition and profile are required" });
      return;
    }

    try {
      const result = await invokeLLM({
        model: "gpt-6-luna",
        reasoning: { effort: "low" },
        maxTokens: 900,
        messages: [
          {
            role: "system",
            content:
              "You are ContestPilot, a sharp hackathon coach. Give practical, specific advice for a beginner builder. Keep the answer concise, prioritize a credible end-to-end MVP, and never invent competition rules. Return JSON only.",
          },
          {
            role: "user",
            content: JSON.stringify({
              task: request,
              userProfile: profile,
              selectedCompetition: {
                name: competition.name,
                deadline: competition.deadline,
                prize: competition.prize,
                description: competition.description,
                requirements: competition.checklist,
                suggestedDirection: competition.idea,
              },
              outputShape: {
                answer: "One crisp paragraph in Vietnamese explaining the best MVP direction and why.",
                nextActions: ["Exactly 3 concrete actions to take today."],
                risk: "One scope risk to avoid.",
              },
            }),
          },
        ],
        responseFormat: {
          type: "json_schema",
          json_schema: {
            name: "contestpilot_coach",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                answer: { type: "string" },
                nextActions: { type: "array", items: { type: "string" } },
                risk: { type: "string" },
              },
              required: ["answer", "nextActions", "risk"],
            },
          },
        },
      });
      const content = result.choices[0]?.message?.content;
      if (typeof content !== "string") throw new Error("The agent returned no text");
      const parsed = JSON.parse(content) as { answer: string; nextActions: string[]; risk: string };
      res.json({ result: parsed, model: result.model });
    } catch (error) {
      console.error("[AI coach] Failed:", error);
      res.status(502).json({ error: "The coach is temporarily unavailable" });
    }
  });

  registerOAuthRoutes(app);
  app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
