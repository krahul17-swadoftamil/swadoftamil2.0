import { moodBasedText } from "./moodAI";

export const generateComboAIText = (combo) => {
  const lang = combo?.ai_language || "en";
  const mood = combo?.ai_mood;

  // 1️⃣ Admin override wins
  if (combo?.ai_description) {
    return combo.ai_description;
  }

  const baseText = {
    en: "Soft idlis served with hot sambar and two traditional chutneys.",
    hinglish: "Soft idli, garam sambar aur do traditional chutney ke saath.",
    ta: "மென்மையான இட்லி, சூடான சாம்பார் மற்றும் இரண்டு சட்னிகள்.",
  };

  let text = baseText[lang] || baseText.en;

  // 2️⃣ Mood layer
  if (mood) {
    text += " " + moodBasedText(mood, lang);
  }

  return text;
};