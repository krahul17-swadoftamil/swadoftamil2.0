import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import GoogleSignInButton from "./GoogleSignInButton";

/* ======================================================
   AccountModal — CLEAN & DEDUPED
====================================================== */

const STEPS = {
  PHONE: "phone",
  OTP: "otp",
  PROFILE: "profile",
};

export default function AccountModal({ open, onClose, onSuccess }) {
  const { sendOTP, login, completeProfile } = useAuth();

  const [step, setStep] = useState(STEPS.PHONE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isDev = Boolean(import.meta.env.DEV);

  const [phone, setPhone] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  /* ================= RESET ================= */
  useEffect(() => {
    if (!open) return;
    setStep(STEPS.PHONE);
    setError(null);
    setPhone("");
    setEnteredOtp("");
    setName("");
    setEmail("");
    setRememberMe(false);
  }, [open]);

  /* ================= HELPERS ================= */
  const run = async (fn) => {
    try {
      setLoading(true);
      setError(null);
      await fn();
    } catch (e) {
      setError(e?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  /* ================= ACTIONS ================= */
  const sendOtpHandler = () =>
    run(async () => {
      if (phone.length !== 10) throw new Error("Enter valid 10-digit number");
      await sendOTP(phone);
      setStep(STEPS.OTP);
    });

  const verifyOtpHandler = () =>
    run(async () => {
      const validLength = isDev
        ? enteredOtp.length === 4 || enteredOtp.length === 6
        : enteredOtp.length === 6;
      if (!validLength) throw new Error("Enter 6-digit OTP");

      const res = await login(phone, enteredOtp, rememberMe);

      const isNew = res.is_new_customer || res.isNew;
      if (isNew) {
        setStep(STEPS.PROFILE);
        return;
      }

      onSuccess?.(res.customer);
      onClose();
    });

  const saveProfileHandler = () =>
    run(async () => {
      if (!name.trim()) throw new Error("Name required");

      const res = await completeProfile(name.trim(), email.trim() || null);

      onSuccess?.(res.customer);
      onClose();
    });

  /* ======================================================
     RENDER
  ====================================================== */
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 bg-white/95 dark:bg-slate-950/95 border border-amber-200/50 dark:border-amber-500/20 shadow-2xl overflow-hidden"
            initial={{ scale: 0.96, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 30, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.2),_transparent_55%)] pointer-events-none" />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 h-9 w-9 rounded-full border border-amber-200 bg-white text-amber-700 hover:bg-amber-50"
            >
              X
            </button>

            <div className="relative space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-amber-600 font-semibold">
                    Account access
                  </p>
                  <h2 className="text-2xl font-heading font-semibold text-foreground">
                    {step === STEPS.PHONE && "Sign in or create account"}
                    {step === STEPS.OTP && "Verify your OTP"}
                    {step === STEPS.PROFILE && "Finish your profile"}
                  </h2>
                </div>
                <div className="text-xs font-semibold text-amber-600">
                  {step === STEPS.PHONE && "1 / 3"}
                  {step === STEPS.OTP && "2 / 3"}
                  {step === STEPS.PROFILE && "3 / 3"}
                </div>
              </div>

              {step === STEPS.PHONE && (
                <div className="space-y-4">
                  <GoogleSignInButton
                    rememberMe={rememberMe}
                    onSuccess={() => {
                      onSuccess?.();
                      onClose();
                    }}
                    onError={setError}
                  />

                  <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    Remember me for 30 days
                  </label>

                  <div>
                    <label className="text-sm font-semibold text-foreground">Mobile number</label>
                    <input
                      value={phone}
                      onChange={(e) =>
                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                      className="mt-2 w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-amber-500/20 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                      placeholder="10-digit number"
                      autoFocus
                    />
                  </div>

                  {error && <p className="text-rose-500 text-sm">{error}</p>}

                  <button
                    onClick={sendOtpHandler}
                    disabled={loading || phone.length !== 10}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-700 to-orange-700 text-white font-semibold disabled:opacity-50"
                  >
                    Send OTP
                  </button>
                </div>
              )}

              {step === STEPS.OTP && (
                <div className="space-y-4">
                  <input
                    value={enteredOtp}
                    onChange={(e) =>
                      setEnteredOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    className="w-full px-4 py-3 text-center text-2xl tracking-[0.3em] rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-amber-500/20 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                    placeholder={isDev ? "1234 or 6-digit OTP" : "6-digit OTP"}
                    autoFocus
                  />

                  {error && <p className="text-rose-500 text-sm">{error}</p>}

                  <button
                    onClick={verifyOtpHandler}
                    disabled={loading}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-700 to-orange-700 text-white font-semibold disabled:opacity-50"
                  >
                    Verify OTP
                  </button>

                  <button
                    onClick={() => setStep(STEPS.PHONE)}
                    className="w-full text-sm text-muted-foreground hover:text-foreground"
                  >
                    Change mobile number
                  </button>
                </div>
              )}

              {step === STEPS.PROFILE && (
                <div className="space-y-4">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-amber-500/20 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                    placeholder="Full Name"
                    autoFocus
                  />

                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-amber-500/20 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                    placeholder="Email (optional)"
                    type="email"
                  />

                  {error && <p className="text-rose-500 text-sm">{error}</p>}

                  <button
                    onClick={saveProfileHandler}
                    disabled={loading || !name.trim()}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-700 to-orange-700 text-white font-semibold disabled:opacity-50"
                  >
                    Continue
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
