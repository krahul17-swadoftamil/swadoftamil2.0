/**
 * Minimal billing auth shim used by POS pages.
 * In the real app this should be backed by proper auth logic and session handling.
 */
export function useBillingAuth() {
  // Placeholder values good enough for local development
  const staffName = "Cashier"
  const role = "cashier"
  const logout = () => { console.log("billing logout (stub)"); };
  const shiftTimeRemaining = 1000 * 60 * 60 * 4; // 4 hours
  const isManager = false;
  const isCashier = true;
  // Minimal token stub for billing API calls; in production this should be replaced
  const token = null;

  return {
    staffName,
    role,
    logout,
    shiftTimeRemaining,
    isManager,
    isCashier,
    token,
  };
}
