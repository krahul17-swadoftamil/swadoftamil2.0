export function useOrderCount() {
  const incrementOrderCount = () => {
    // Mock implementation - in real app this would increment a counter
    console.log('Incrementing order count');
  };

  const orderCount = 0; // Mock - would load from storage

  return { incrementOrderCount, orderCount };
}