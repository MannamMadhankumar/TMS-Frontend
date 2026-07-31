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
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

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
    const { intersectionName, currentFlow, queueLength, co2Ppm, prompt } = req.body;

    const userPrompt = prompt || `Analyze current intersection metrics for ${intersectionName || 'Broadway & 7th'}:
Flow: ${currentFlow || 124} vpm
Queue Length: ${queueLength || 14.2}m
CO2 Emissions: ${co2Ppm || 412} ppm

Provide a concise 3-bullet AI Command Analysis covering:
1. Signal Timing Optimization Strategy
2. Platoon Dispersion Recommendation
3. Emission Mitigation Action`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction: "You are the Traffic.AI Adaptive Signal Command Engine. Provide sharp, ultra-professional, bulleted traffic engineering analysis and signal control recommendations for emergency command room operators.",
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
      fallback: [
        "1. Adaptive Signal Optimization: Extend Northbound green wave phase by +8s to alleviate incoming platoon.",
        "2. Cross-Street Balance: Maintain East-West clearance window at 22s to prevent queue overflow into 8th Ave.",
        "3. Eco-Routing Trigger: Signal eco-deceleration advice to connected transit vehicles to lower CO2 spikes."
      ].join("\n")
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
