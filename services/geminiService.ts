import { GoogleGenAI, Type } from "@google/genai";

export const translateBatch = async (
  texts: string[],
  targetLanguage: string,
  tone: string
): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  // If no text, return empty
  if (texts.length === 0) return [];
  // Filter out empty strings or just whitespace to save tokens, but keep indices aligned? 
  // Better to just send all to maintain array index alignment easily.

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are an expert presentation translator. 
    Translate the following array of text segments for a PowerPoint presentation into ${targetLanguage}.
    
    Guidelines:
    1. Tone: ${tone}.
    2. Maintain the length of the text as closely as possible to the original to preserve layout.
    3. Do not add explanations.
    4. Keep proper nouns intact if they shouldn't be translated.
    5. Return ONLY a JSON array of strings corresponding 1-to-1 with the input array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        role: 'user',
        parts: [
          { text: prompt },
          { text: JSON.stringify(texts) }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const jsonStr = response.text || "[]";
    const translatedArray = JSON.parse(jsonStr);

    if (!Array.isArray(translatedArray)) {
      throw new Error("Invalid response format from AI");
    }

    // Fallback if lengths don't match (rare with structured output but good safety)
    if (translatedArray.length !== texts.length) {
      console.warn("Translation count mismatch. Padding with original text.");
      return texts.map((original, i) => translatedArray[i] || original);
    }

    return translatedArray;

  } catch (error) {
    console.error("Translation Error:", error);
    // On error, return original text so the slide isn't broken, just untranslated
    return texts;
  }
};
