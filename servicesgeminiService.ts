import { GoogleGenAI } from "@google/genai";
import { DailyLog, UserSettings } from "../types";

export const generateWeeklyCoaching = async (logs: DailyLog[], settings: UserSettings): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Acteer als een wereldklasse pedagoog en performance coach, gespecialiseerd in neurologie, metacognitie en 'optimal human performance' voor studenten.
      
      Analyseer de volgende data van student ${settings.name} over de afgelopen week.
      Doel van de week: "${settings.weeklyGoalDescription}".
      Virtueel uurloon (opportunity cost): €${settings.hourlyWage}.

      Data (JSON):
      ${JSON.stringify(logs)}

      Geef feedback in het Nederlands.
      Structuur je antwoord als volgt:
      1. **Metacognitief Inzicht:** Wat valt op in de patronen? (Bv. relatie tussen slaap en tevredenheid, of social media en energie).
      2. **De 'Opportunity Cost' Realiteit:** Confronteer de student vriendelijk maar duidelijk met het geld dat ze 'verloren' hebben door social media, en wat ze daarmee hadden kunnen doen.
      3. **Neurologische Tip:** Geef één concrete, wetenschappelijke tip om hun brein te optimaliseren voor volgende week (agency verhogen).
      4. **Groei Mindset:** Een motiverende afsluiter gericht op competentie.

      Houd het beknopt (max 300 woorden) maar impactvol. Gebruik markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Kon geen analyse genereren.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Er is een fout opgetreden bij het genereren van de coachingsanalyse. Controleer je internetverbinding of API sleutel.";
  }
};