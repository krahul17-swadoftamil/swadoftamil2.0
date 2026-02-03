export function useLastOrder() {
  const saveLastOrder = (order) => {
    // Mock implementation - in real app this would save to localStorage/API
    console.log('Saving last order:', order);
  };

  const lastOrder = null; // Mock - would load from storage

  return { saveLastOrder, lastOrder };
}