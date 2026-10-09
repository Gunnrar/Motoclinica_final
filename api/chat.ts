import { GoogleGenAI } from '@google/genai';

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

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { messages, systemInstruction, model = 'gemini-2.5-flash' } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const ai = getGeminiClient();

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

    return res.status(200).json({ text: replyText });
  } catch (err: unknown) {
    console.error('Error in /api/chat:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return res.status(500).json({ 
      error: errorMessage,
      fallbackText: 'Unable to reach Gemini AI at the moment. Please verify that GEMINI_API_KEY is configured in your Vercel Environment Variables, or refer to our Fix Card Library for standard scooter service guides.'
    });
  }
}
