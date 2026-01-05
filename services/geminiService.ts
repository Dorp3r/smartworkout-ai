
import { GoogleGenAI } from "@google/genai";
import { UserProfile, Exercise, BioHistoryEntry } from "../types";

// Always use a named parameter and access process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCalorieEstimate = async (
  exercise: Exercise,
  user: UserProfile
): Promise<number> => {
  const prompt = `
    Estimate the calories burned for a single workout session of the following exercise.
    
    User Stats:
    - Weight: ${user.weight}kg
    - Height: ${user.height}cm
    - Body Fat: ${user.bodyFat}%
    - Gender: ${user.gender}
    - Age: ${user.age}

    Exercise: "${exercise.name}"
    Details/Intensity: "${exercise.details}"

    RETURN ONLY A NUMBER (integer) representing the estimated Kcal. Do not add text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    // Use .text property instead of text() method.
    const text = response.text?.trim();
    const kcal = parseInt(text || '0', 10);
    return isNaN(kcal) ? 0 : kcal;
  } catch (error) {
    console.error("Error fetching calorie estimate:", error);
    return 0;
  }
};

/**
 * Calcula calorias para uma atividade manual livre
 */
export const getCustomActivityKcal = async (
  activityName: string,
  duration: number,
  user: UserProfile
): Promise<number> => {
  if (!activityName) return 0;

  const prompt = `
    Estimate the calories burned for this custom physical activity.
    
    User Profile:
    - Weight: ${user.weight}kg, Height: ${user.height}cm, Body Fat: ${user.bodyFat}%, Age: ${user.age}, Gender: ${user.gender}

    Activity: "${activityName}"
    Duration: ${duration} minutes

    Analyze the MET (Metabolic Equivalent of Task) for this specific activity and calculate the total calories burned based on the user's weight and time.
    
    RETURN ONLY A NUMBER (integer) representing the estimated Kcal. Do not add text or units.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Use .text property instead of text() method.
    const text = response.text?.trim();
    const kcal = parseInt(text || '0', 10);
    return isNaN(kcal) ? 0 : kcal;
  } catch (error) {
    console.error("Error calculating custom activity kcal:", error);
    return 0;
  }
};

export const sendChatMessage = async (
  history: { role: string; parts: { text: string }[] }[],
  newMessage: string,
  user: UserProfile
) => {
  const systemInstruction = `
    You are an expert fitness coach and nutritionist named "Pedro's Coach".
    You are helping a user named ${user.name} with their workout routine.
    
    User Context:
    - Weight: ${user.weight}kg
    - Body Fat: ${user.bodyFat}%
    
    Be concise, motivating, and focus on the goal: "Secar sem perder massa muscular".
    If asked about calories, estimate based on their stats.
  `;

  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: { systemInstruction },
      history: history as any,
    });

    const response = await chat.sendMessage({ message: newMessage });
    // Use .text property instead of text() method.
    return response.text || "Sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Chat error:", error);
    return "I'm having trouble connecting to the training server right now.";
  }
};

export const analyzeBioimpedance = async (
  fileBase64: string, 
  mimeType: string,
  previousEntry?: BioHistoryEntry
): Promise<Partial<BioHistoryEntry> | null> => {
  const prevContext = previousEntry 
    ? `PREVIOUS DATA (for comparison): Weight: ${previousEntry.weight}kg, BodyFat: ${previousEntry.bodyFat}%, Muscle: ${previousEntry.muscleMass}kg` 
    : "NO PREVIOUS DATA (This is the first entry).";

  const prompt = `
    Analyze this bioimpedance result image/document.
    
    1. **EXTRACT DATE**: Format DD/MM/YYYY.
    2. **EXTRACT METRICS**: Weight (kg), Body Fat %, Muscle Mass (kg), Visceral Fat, Water %, Metabolic Age.
    3. **EVALUATE PROGRESS (${prevContext})**: 'worsening', 'stagnation', 'improving', 'excellent'.
    4. **COACH TIP**: Be direct.

    Return strictly valid JSON:
    {
      "date": "DD/MM/YYYY",
      "weight": number,
      "bodyFat": number,
      "muscleMass": number | null,
      "visceralFat": number | null,
      "waterPct": number | null,
      "metabolicAge": number | null,
      "mood": "worsening" | "stagnation" | "improving" | "excellent",
      "tip": "string"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType, data: fileBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: 'application/json'
      }
    });

    // Use .text property instead of text() method.
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (e) {
    console.error("Error analyzing bioimpedance:", e);
    return null;
  }
};
