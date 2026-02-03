export const moodBasedText = (mood, lang = "en") => {
  const moods = {
    rainy: {
      en: "Perfect for a rainy morning with hot sambar and soft idlis.",
      hinglish: "Baarish ke din garam sambar ke saath perfect comfort breakfast.",
      ta: "மழைக்காலத்தில் சூடான சாம்பாருடன் அருமையான காலை உணவு.",
    },
    fasting: {
      en: "Light, soothing and easy on the stomach.",
      hinglish: "Halka, easy aur fasting ke liye suitable.",
      ta: "எளிதாக ஜீரணமாகும் லேசான உணவு.",
    },
    weekday: {
      en: "Quick, reliable breakfast for busy mornings.",
      hinglish: "Busy weekdays ke liye fast aur reliable breakfast.",
      ta: "பணிபரபரப்பான நாட்களுக்கு சரியான காலை உணவு.",
    },
    weekend: {
      en: "Relaxed, homestyle breakfast to enjoy slowly.",
      hinglish: "Weekend ke liye relaxed aur ghar jaisa breakfast.",
      ta: "வீட்டுச்சுவை கொண்ட சோம்பேறி காலை உணவு.",
    },
  };

  return moods[mood]?.[lang] || "";
};