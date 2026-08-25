/**
 * Analyzes journal content for wellbeing signals using a keyword matching engine
 * or the official Gemini API if GEMINI_API_KEY is available.
 * 
 * @param {string} text 
 * @returns {Promise<{signals: string[], summary: string}>}
 */
export async function analyzeJournalEntry(text) {
  if (!text || text.trim() === '') {
    return { signals: ['Neutral'], summary: 'Write down your thoughts to receive a supportive summary.' };
  }

  const lowercase = text.toLowerCase();
  const signals = [];
  
  if (/stress|stressed|worry|worried|panic|overwhelmed|nervous/.test(lowercase)) {
    signals.push("Stress");
  }
  if (/anxious|anxiety|panic|nervous/.test(lowercase)) {
    signals.push("Anxiety");
  }
  if (/sad|depressed|lonely|crying|unhappy|hopeless|down|gloomy/.test(lowercase)) {
    signals.push("Low Mood");
  }
  if (/happy|excited|good|great|glad|joy|calm|relaxed|peaceful|proud/.test(lowercase)) {
    signals.push("Positive Mood");
  }
  if (/exam|study|studying|college|test|assignment|grade|deadline|university/.test(lowercase)) {
    signals.push("Academic Pressure");
  }
  if (/sleep|tired|insomnia|awake|nightmare|exhausted/.test(lowercase)) {
    signals.push("Sleep Concerns");
  }
  if (/friend|lonely|alone|argument|fight|relationship|family|parents/.test(lowercase)) {
    signals.push("Social Concerns");
  }
  
  if (signals.length === 0) {
    signals.push("Neutral Mood");
  }

  // Supportive fallback summary
  let summary = "";
  if (signals.includes("Positive Mood")) {
    summary = "It sounds like you're in a positive mindset! Nurturing these calm and cheerful moments is a great way to build emotional resilience.";
  } else if (signals.includes("Academic Pressure") && (signals.includes("Stress") || signals.includes("Anxiety"))) {
    summary = "You seem to be carrying a lot of academic pressure right now. Remember to prioritize your peace of mind and take regular breaks.";
  } else if (signals.includes("Sleep Concerns")) {
    summary = "It looks like sleep or tiredness has been affecting you. Rest is crucial for your academic focus; try a calming bedtime routine.";
  } else if (signals.includes("Low Mood") || signals.includes("Anxiety")) {
    summary = "It sounds like you are experiencing a heavier emotional state. Try to practice box breathing and be gentle with yourself today.";
  } else {
    summary = "Thank you for journaling today. Reflecting on your thoughts regularly is a wonderful step toward understanding your wellbeing.";
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Analyze this student journal entry for these emotional wellbeing signals: Stress, Anxiety, Low mood, Positive mood, Academic pressure, Sleep concerns, Social concerns.
Journal entry: "${text.replace(/"/g, '\\"')}"
Return a JSON object with:
{
  "signals": ["Stress", ...],
  "summary": "Supportive, non-diagnostic 2-sentence summary."
}
Only output raw JSON. Do not include markdown wraps (like \`\`\`json) or extra commentary.`
            }]
          }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (jsonText) {
          const result = JSON.parse(jsonText.trim());
          if (result.signals && result.summary) {
            return {
              signals: result.signals,
              summary: result.summary
            };
          }
        }
      }
    } catch (e) {
      console.error("Gemini API call failed, falling back to local engine:", e);
    }
  }

  return { signals, summary };
}
