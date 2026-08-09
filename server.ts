import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI client securely on server side
const geminiApiKey = process.env.GEMINI_API_KEY;

const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'traffic-ai-command-center',
        },
      },
    })
  : null;

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    system: "Traffic.AI Command Center Backend",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// AI Traffic Copilot / Audit endpoint using Gemini 3.6 Flash
app.post("/api/gemini/traffic-analysis", async (req, res) => {
  try {
    if (!ai) {
  return res.status(503).json({
    success: false,
    fallback:
      "Gemini AI is not configured. Please add GEMINI_API_KEY to the .env file.",
  });
}
    const { intersectionName, currentFlow, queueLength, co2Ppm, prompt } = req.body;

    const userPrompt =
  prompt ||
  `Analyze the current intersection metrics using ONLY the telemetry provided below.

Intersection: ${intersectionName ?? 'Not provided'}
Flow: ${currentFlow ?? 'Not provided'} vpm
Queue Length: ${queueLength ?? 'Not provided'} m
CO2 Emissions: ${co2Ppm ?? 'Not provided'} ppm

Provide a concise 3-section AI Command Analysis covering:
1. Signal Timing Optimization Strategy
2. Platoon Dispersion Recommendation
3. Emission Mitigation Action

If any required metric is missing, clearly state that it is unavailable and explain what additional data is required. Do not invent or assume missing measurements.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction: `
You are Traffic.AI, a traffic-management decision-support assistant.

Analyze ONLY the information provided in the user request.

Your response must:

1. Clearly identify the measured/input values provided by the user.
2. Separate facts from assumptions and estimates.
3. Provide practical traffic-management or signal-timing recommendations.
4. Explain the engineering reasoning behind each recommendation.
5. Identify important missing information when it prevents an accurate calculation.
6. Use numerical calculations only when the required input data is available.
7. If a value cannot be calculated from the provided data, say that it is an estimate or that additional data is required.
8. Never invent sensor readings, lane counts, traffic capacity, saturation flow, vehicle counts, signal timings, emissions measurements, or other field data.
9. Never claim that a recommendation is guaranteed to produce a specific queue reduction, throughput increase, emissions reduction, or travel-time improvement.
10. Do not claim that you directly changed or controlled a traffic signal.
11. Present recommendations as decision-support guidance that requires validation by a qualified traffic operator or engineer.

When recommending signal changes, consider:
- Current traffic demand
- Queue length
- Existing signal timing, if provided
- Phase/split information, if provided
- Lane configuration, if provided
- Downstream congestion or spillback risk, if provided
- Emergency priority requirements, if provided

If critical information is missing, explicitly state what information is needed.

Use concise, professional sections and bullet points suitable for a traffic command-center dashboard.
`,
      },
    });

    res.json({
      success: true,
      analysis: response.text || "No response generated.",
      timestamp: new Date().toLocaleTimeString(),
    });
  } catch (error: any) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate AI traffic analysis",
      fallback:
  "AI analysis is temporarily unavailable. No traffic-control recommendation was generated because the Gemini service could not be reached.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Traffic.AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
