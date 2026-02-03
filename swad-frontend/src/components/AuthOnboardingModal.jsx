import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import api from "../api";

/* ======================================================
   AuthOnboardingModal — Phone + Address Required
   Used after Google login for new users
====================================================== */

export default function AuthOnboardingModal({ open, requirements, onClose }) {
  const {
    user,
    sendOTP,
    login,
    completeProfile,
    refreshCustomer,
    logout,
  } = useAuth();

  const isDev = Boolean(import.meta.env.DEV);
  const requirePhone = requirements?.requirePhone ?? true;
  const requireAddress = requirements?.requireAddress ?? true;

  const [step, setStep] = useState(requirePhone ? "phone" : "address");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [phone, setPhone] = useState(user?.phone || "");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");

  const canUseOtp = useMemo(() => {
    if (!otp) return false;
    if (isDev) {
      return otp.length === 4 || otp.length === 6;
    }
    return otp.length === 6;
  }, [otp, isDev]);

  useEffect(() => {
    if (!open) return;
    setStep(requirePhone ? "phone" : "address");
    setLoading(false);
    setError("");
    setMessage("");
    setPhone(user?.phone || "");
    setOtp("");
    setOtpSent(false);
    setName(user?.name || "");
    setEmail(user?.email || "");
    setLine1("");
    setCity("");
    setPincode("");
  }, [open, requirePhone, user?.phone, user?.name, user?.email]);

  if (!open) return null;

  const handleSendOtp = async () => {
    if (phone.length !== 10) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await sendOTP(phone);
      if (isDev && res?.otp) {
        setMessage(`Dev OTP: ${res.otp}`);
      } else {
        setMessage("OTP sent to your phone");
      }
      setOtpSent(true);
    } catch (err) {
      setError(err?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!canUseOtp) {
      setError(isDev ? "Enter 4 or 6 digits" : "Enter 6-digit OTP");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await login(phone, otp);
      if (!requireAddress) {
        onClose?.();
        return;
      }
      setStep("address");
    } catch (err) {
      setError(err?.message || "Invalid OTP");
      setOtp("");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAddress = async () => {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    if (!line1.trim() || !city.trim() || !pincode.trim()) {
      setError("Please fill in the complete address");
      return;
    }
    if (pincode.trim().length < 5) {
      setError("Enter a valid pincode");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (name.trim() !== (user?.name || "") || email.trim() !== (user?.email || "")) {
        await completeProfile(name.trim(), email.trim() || null);
      }

      await api.post("/orders/address/add/", {
        customer_id: user?.id,
        line1: line1.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
        is_default: true,
      });

      await refreshCustomer?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || "Failed to save address");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    onClose?.();
  };

  return (
    <AnimatePresence>
      <motion.div
        key="auth-onboarding-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[999] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xl"
      >
        <motion.div
          key="auth-onboarding-card"
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.98 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative w-full sm:max-w-lg bg-white/95 dark:bg-slate-950/95 rounded-t-3xl sm:rounded-3xl border border-amber-200/40 dark:border-amber-500/20 shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.18),_transparent_55%)] pointer-events-none" />

          <div className="relative p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-amber-600 font-semibold">Complete Profile</p>
                <h2 className="text-2xl font-heading font-semibold text-foreground">Verify &amp; save delivery details</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  We need your verified phone and address to serve you better.
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="text-xs font-semibold px-3 py-1.5 rounded-full border border-amber-200 text-amber-700 hover:bg-amber-50"
              >
                Sign out
              </button>
            </div>

            {step === "phone" && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-foreground">Mobile number</label>
                  <input
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="10-digit mobile number"
                    inputMode="numeric"
                    className="mt-2 w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                </div>

                {otpSent && (
                  <div>
                    <label className="text-sm font-semibold text-foreground">OTP</label>
                    <input
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="6-digit OTP"
                      inputMode="numeric"
                      className="mt-2 w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                    />
                  </div>
                )}

                {error && <div className="text-sm text-rose-500">{error}</div>}
                {message && <div className="text-sm text-emerald-600">{message}</div>}

                <div className="flex gap-3">
                  <button
                    onClick={handleSendOtp}
                    disabled={loading || phone.length !== 10}
                    className="flex-1 py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50"
                  >
                    {otpSent ? "Resend OTP" : "Send OTP"}
                  </button>
                  {otpSent && (
                    <button
                      onClick={handleVerifyOtp}
                      disabled={loading || !canUseOtp}
                      className="flex-1 py-3 rounded-2xl font-semibold border border-amber-200 text-amber-700 hover:bg-amber-50 disabled:opacity-50"
                    >
                      Verify &amp; Continue
                    </button>
                  )}
                </div>
              </div>
            )}

            {step === "address" && (
              <div className="space-y-4">
                <div className="grid gap-3">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email (optional)"
                    type="email"
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                  <textarea
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="Address line"
                    rows={3}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                    />
                    <input
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      placeholder="Pincode"
                      inputMode="numeric"
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                    />
                  </div>
                </div>

                {error && <div className="text-sm text-rose-500">{error}</div>}

                <button
                  onClick={handleSaveAddress}
                  disabled={loading || (requireAddress && !line1.trim())}
                  className="w-full py-3.5 rounded-2xl font-semibold text-white bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50"
                >
                  Save &amp; Continue
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
