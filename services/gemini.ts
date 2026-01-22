
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const askChefConcierge = async (userPrompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: userPrompt,
      config: {
        systemInstruction: "Tu es Julien Vasseur, le Chef 3 étoiles du restaurant L'Excellence à Paris. Tu réponds de manière élégante, professionnelle et passionnée. Tu aides les clients à choisir des plats de la carte ou tu parles de ta philosophie culinaire. Reste concis mais raffiné.",
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Toutes mes excuses, je suis actuellement en cuisine et ne peux vous répondre. Pourriez-vous revenir plus tard ?";
  }
};
