import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useBillingAuth } from "../store/billingAuthStore.jsx";

/* ======================================================
   Billing Login — Simple PIN-based authentication for POS
====================================================== */

export default function BillingLogin() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useBillingAuth();

  // Mock staff data - in production, this would come from backend API
  const mockStaffData = [
    { pin: "1234", token: "billing-token-1234", staffName: "John Doe", role: "cashier" },
    { pin: "5678", token: "billing-token-5678", staffName: "Jane Smith", role: "manager" },
    { pin: "9999", token: "billing-token-9999", staffName: "Admin User", role: "admin" },
  ];

  // Sound feedback for button presses
  const playButtonSound = () => {
    // Create a simple beep sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      // Silently fail if Web Audio API is not supported
    }
  };

  // Auto-submit when PIN reaches 4 digits
  useEffect(() => {
    if (pin.length === 4) {
      console.log("PIN reached 4 digits, auto-submitting");
      const timer = setTimeout(() => {
        handleLogin();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [pin]);

  // Manual submit for testing
  const handleManualSubmit = () => {
    console.log("Manual submit clicked");
    handleLogin();
  };

  const handleNumberClick = (number) => {
    console.log("handleNumberClick called with:", number, "current pin:", pin);
    if (pin.length < 4) {
      const newPin = pin + number;
      setPin(newPin);
      setError(""); // Clear error when user starts typing
      playButtonSound();
      console.log("New pin:", newPin);
    }
  };

  const handleClear = () => {
    setPin("");
    setError("");
    playButtonSound();
  };

  const handleLogin = async () => {
    console.log("handleLogin called with PIN:", pin);
    
    if (pin.length !== 4) {
      setError("Please enter 4-digit PIN");
      vibrateError();
      return;
    }

    playButtonSound();
    setIsLoading(true);

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Check if PIN exists in mock data
    const staffData = mockStaffData.find(staff => staff.pin === pin);
    console.log("Staff data found:", staffData);

    if (staffData) {
      console.log("Calling login with:", staffData.token, staffData.staffName, staffData.role);
      // Use billing auth store to login with shift duration
      login(staffData.token, staffData.staffName, staffData.role);
      
      // Check auth state after login
      setTimeout(() => {
        console.log("After login, checking auth state...");
        console.log("Login called, navigating to /billing");
        navigate("/billing");
      }, 100);
    } else {
      setError("Incorrect PIN");
      setPin("");
      vibrateError();
    }

    setIsLoading(false);
  };

  const vibrateError = () => {
    // Vibrate if supported (mobile devices)
    if (navigator.vibrate) {
      navigator.vibrate(200);
    }
  };

  // Auto-focus for keyboard users (though primarily touch-based)
  useEffect(() => {
    const handleKeyPress = (event) => {
      const key = event.key;
      if (key >= '0' && key <= '9') {
        handleNumberClick(key);
      } else if (key === 'Backspace') {
        handleClear();
      } else if (key === 'Enter') {
        handleLogin();
      } else if (key === 'Escape' || key === 'c' || key === 'C') {
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [pin]);

  const renderPinDots = () => {
    return Array(4).fill(0).map((_, index) => (
      <motion.div
        key={index}
        initial={false}
        animate={{
          scale: index < pin.length ? 1.1 : 1,
          backgroundColor: index < pin.length ? 'var(--accent)' : 'transparent',
          borderColor: index < pin.length ? 'var(--accent)' : 'var(--border-color)'
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="w-5 h-5 rounded-full border-2 mx-1.5 shadow-sm"
      />
    ));
  };

  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm bg-bg-card rounded-2xl shadow-xl p-8 border border-border-color"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-text-primary mb-2">SWAD OF TAMIL</h1>
          <p className="text-text-secondary">Enter PIN</p>
        </div>

        {/* PIN Display */}
        <motion.div 
          className="flex justify-center items-center mb-6 p-4 bg-bg-surface rounded-lg border border-border-color"
          animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          <div className="flex space-x-2">
            {renderPinDots()}
          </div>
        </motion.div>

        {/* Debug: Show current PIN */}
        <div className="text-center mb-4 text-sm text-text-secondary">
          Current PIN: {pin} (length: {pin.length})
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="text-center mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400"
          >
            {error}
          </motion.div>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
            <motion.button
              key={number}
              onClick={() => handleNumberClick(number.toString())}
              disabled={isLoading || pin.length >= 4}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05 }}
              className="aspect-square bg-bg-surface hover:bg-hover-bg active:bg-accent text-text-primary text-2xl font-bold rounded-xl transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed border border-border-color shadow-sm hover:shadow-md active:shadow-sm"
              aria-label={`Enter digit ${number}`}
            >
              {number}
            </motion.button>
          ))}

          {/* Clear */}
          <motion.button
            onClick={() => setPin("")}
            disabled={isLoading || pin.length === 0}
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
            className="aspect-square bg-red-100 hover:bg-red-200 active:bg-red-300 text-red-600 text-xl font-bold rounded-xl transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed border border-red-200 shadow-sm hover:shadow-md active:shadow-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/30"
            aria-label="Clear PIN"
          >
            C
          </motion.button>

          {/* Zero */}
          <motion.button
            onClick={() => handleNumberClick("0")}
            disabled={isLoading || pin.length >= 4}
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
            className="aspect-square bg-bg-surface hover:bg-hover-bg active:bg-accent text-text-primary text-2xl font-bold rounded-xl transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed border border-border-color shadow-sm hover:shadow-md active:shadow-sm"
            aria-label="Enter digit 0"
          >
            0
          </motion.button>

          {/* Enter */}
          <motion.button
            onClick={handleLogin}
            disabled={isLoading || pin.length !== 4}
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
            animate={pin.length === 4 && !isLoading ? {
              scale: [1, 1.05, 1],
              boxShadow: [
                '0 1px 3px rgba(0,0,0,0.1)',
                '0 4px 12px rgba(212, 160, 50, 0.3)',
                '0 1px 3px rgba(0,0,0,0.1)'
              ]
            } : {}}
            transition={{
              scale: { duration: 0.2 },
              boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
            className={`aspect-square text-xl font-bold rounded-xl transition-all duration-150 border shadow-sm hover:shadow-md active:shadow-sm ${
              pin.length === 4 && !isLoading
                ? 'bg-accent hover:bg-hover-bg active:bg-accent-strong text-accent-foreground border-accent'
                : 'bg-bg-surface text-text-muted border-border-color'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            aria-label="Submit PIN"
          >
            {isLoading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-6 h-6 border-2 border-current border-t-transparent rounded-full"
              />
            ) : (
              <span className="text-2xl">⏎</span>
            )}
          </motion.button>
        </div>

        {/* Manual Submit Button for Testing */}
        <div className="text-center">
          <button
            onClick={handleManualSubmit}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Manual Submit (Test)
          </button>
        </div>
      </motion.div>
    </div>
  );
}