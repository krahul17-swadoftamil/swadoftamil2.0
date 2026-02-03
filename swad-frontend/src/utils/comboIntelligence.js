// Normalize serves value safely
export const getServes = (combo) => {
  return (
    combo?.serve_persons ??
    combo?.serves ??
    combo?.serve_count ??
    combo?.serving_for ??
    null
  );
};

// Auto label from serves
export const getComboLabel = (serves) => {
  if (!serves) return null;
  if (serves === 1) return "Solo";
  if (serves === 2) return "Duo";
  if (serves >= 3) return "Family";
  return null;
};

// Best-for copy
export const getBestForText = (serves) => {
  if (!serves) return null;
  if (serves === 1) return "Best for 1 person";
  if (serves === 2) return "Best for couples";
  if (serves >= 3) return "Best for family";
  return null;
};