
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed. Use POST."
    });
  }

  try {
    const { message, history = [], systemInstruction } = req.body || {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Field 'message' wajib diisi."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "GEMINI_API_KEY belum diatur di Vercel."
      });
    }

    const formattedContents = [
      ...(Array.isArray(history) ? history : []),
      {
        role: "user",
        parts: [{ text: message.trim() }]
      }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-latest",
      contents: formattedContents,
      config: {
        systemInstruction:
          systemInstruction ||
          "Kamu adalah RAMXZ AI, asisten AI yang helpful, jelas, dan akurat. Jawab dalam bahasa yang sama dengan pengguna."
      }
    });

    return res.status(200).json({
      reply: response.text || ""
    });

  } catch (error) {
    console.error("Gemini API Error:", JSON.stringify({
      message: error?.message,
      status: error?.status,
      code: error?.code,
      details: error?.error
    }));

    return res.status(500).json({
      error: "Gagal memproses permintaan ke Gemini API.",
      detail: error?.message || "Unknown error"
    });
  }
}
