export function usePersonalization() {
  const trackView = (id, type) => {
    // Mock tracking - in real implementation this would send analytics
    console.log(`Viewed ${type} with id ${id}`);
  };

  const trackClick = (id, type) => {
    // Mock tracking - in real implementation this would send analytics
    console.log(`Clicked ${type} with id ${id}`);
  };

  return { trackView, trackClick };
}