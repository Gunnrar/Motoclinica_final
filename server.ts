import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY || 'AQ.Ab8RN6JnWT9vRJCWbHQ7WDHq66qquv7D5ROXfr2ayug5vVaevQ';
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set in environment');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Multi-turn Gemini chat API endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, systemInstruction, model = 'gemini-3.5-flash' } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const ai = getGeminiClient();

    // Map conversation history to Gemini contents format
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const systemPrompt =
      systemInstruction ||
      'You are MotoClinica AI Master Mechanic, an expert automatic scooter technician in the Philippines specializing in modern automatic scooters and motor scooters (110cc to 160cc commuter scooters, maxi-scooters, and CVT automatic models). You provide step-by-step diagnostic advice, torque specifications, troubleshooting for CVT issues (dragging, tremor, palyado, belt wear, grooved clutch bell, roller weights), engine oil viscosities (10W-30/10W-40 JASO MB), valve clearances, spark plug gap, brake pad replacement, and safety tips. Use clear, friendly, and practical language (English or Taglish when suitable).';

    let replyText = 'No response generated.';
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: { systemInstruction: systemPrompt },
      });
      replyText = response.text || replyText;
    } catch (modelErr: unknown) {
      console.warn(`Primary model "${model}" failed, trying fallback:`, modelErr);
      const fallbackResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents,
        config: { systemInstruction: systemPrompt },
      });
      replyText = fallbackResponse.text || replyText;
    }

    return res.json({ text: replyText });
  } catch (err: unknown) {
    console.error('Error in /api/chat:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return res.status(500).json({ 
      error: errorMessage,
      fallbackText: 'Unable to reach Gemini AI at the moment. Please verify that GEMINI_API_KEY is configured in your settings, or refer to our Fix Card Library for standard scooter service guides.'
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
