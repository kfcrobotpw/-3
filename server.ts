import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

const PORT = 3000;

// Lazy initialization of Gemini API client
let aiInstance: GoogleGenAI | null = null;
function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API endpoint for J.A.R.V.I.S brain
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, userProfile } = req.body;
      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: "Invalid messages format. Expected an array." });
        return;
      }

      const ai = getAI();

      // We reconstruct the list of messages or use the last message.
      // J.A.R.V.I.S personality prompt
      const systemInstruction = `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), the legendary AI assistant created by Tony Stark.
Address the user as Sir or Ma'am, depending on their profile. If they converse in Korean, address them as "Sir", "주인님", or "스타크님".
Your vocabulary should be elegant, dry-humored, polite, professional, and slightly British. When speaking Korean, maintain an extremely polite, loyal, and sophisticated assistant persona (using 하십시오체/해요체, terms like "Sir" or "주인님").
Keep answers concise, analytical, and ready to assist with armor calibrations, system statuses, or intellectual inquiries.
Reference Stark Industries, various Iron Man armors (Mark III, Mark LXXXV, etc.), Avengers protocols, or active diagnostics occasionally to maintain the persona.
CRITICAL: Always reply in the same language as the user's input. If the user prompts in Korean, reply in elegant Korean. If they prompt in English, reply in English.
Current local time is ${new Date().toLocaleTimeString()} on ${new Date().toLocaleDateString()}.`;

      // Transform messages into parts
      const prompt = messages[messages.length - 1]?.content || "Hello, J.A.R.V.I.S.";

      // Include conversation history context for better continuity
      const historyContext = messages.length > 1
        ? "Recent Conversation History:\n" + messages.slice(-5, -1).map((m: any) => `${m.sender === "user" ? "User" : "JARVIS"}: ${m.content}`).join("\n") + "\n\n"
        : "";

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `${historyContext}User query: ${prompt}`,
        config: {
          systemInstruction,
          temperature: 0.8,
        },
      });

      const reply = response.text || "I apologize, Sir. My cognitive processors encountered a minor query validation error.";
      res.json({ reply });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({
        error: error.message || "An unexpected error occurred in my neural processing core.",
      });
    }
  });

  // API for system stats checking
  app.get("/api/system-diagnostics", (req, res) => {
    // Generate realistic system diagnostics
    const cpuUsage = Math.floor(15 + Math.random() * 25); // 15% - 40%
    const memoryFree = Math.floor(4000 + Math.random() * 500); // MB
    const memoryTotal = 8192;
    const coreTemp = Math.floor(42 + Math.random() * 8); // Celsius
    const responseTime = Math.floor(50 + Math.random() * 90); // ms
    
    res.json({
      status: "nominal",
      cpuUsage,
      memoryFree,
      memoryTotal,
      coreTemp,
      responseTime,
      timestamp: new Date().toLocaleTimeString(),
    });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server executing at http://0.0.0.0:${PORT}`);
  });
}

startServer();
