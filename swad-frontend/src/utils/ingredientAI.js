export const ingredientWhyAI = (ingredient, lang = "en") => {
  const key = ingredient.toLowerCase();

  const map = {
    sambar: {
      en: "Toor dal gives body, protein, and comforting warmth to sambar.",
      hinglish: "Toor dal sambar ko thick, protein-rich aur comforting banata hai.",
      ta: "துவரம் பருப்பு சாம்பாருக்கு சத்து மற்றும் நெகிழ்ச்சியான ருசியை தருகிறது.",
    },
    coconut: {
      en: "Fresh coconut adds natural creaminess and traditional flavor.",
      hinglish: "Fresh coconut se chutney creamy aur authentic lagti hai.",
      ta: "புதிய தேங்காய் சட்னிக்கு இயற்கையான சுவையையும் மென்மையையும் தருகிறது.",
    },
    idli: {
      en: "Fermented rice and urad dal create soft, fluffy idlis.",
      hinglish: "Fermentation se idli soft aur halka hota hai.",
      ta: "புளிப்படைந்த மாவு இட்லிக்கு மென்மையான அமைப்பை தருகிறது.",
    },
  };

  return map[key]?.[lang] || map[key]?.en || "";
};