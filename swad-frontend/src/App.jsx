import { Routes, Route } from "react-router-dom";
import { useState } from "react";

/* ================= CONTEXT ================= */
import { AuthProvider, useAuth } from "./context/AuthContext";
import { JWTProvider } from "./context/JWTContext";
import { CartProvider } from "./context/CartContext";
import { NavbarProvider } from "./context/NavbarContext";

/* ================= LAYOUT ================= */
import PremiumNavbar from "./components/PremiumNavbar";
import AccountModal from "./components/AccountModal";
import NotificationCenter from "./components/NotificationCenter";
import FloatingCart from "./components/FloatingCart";
import AuthOnboardingModal from "./components/AuthOnboardingModal";

/* ================= PAGES ================= */
import Home from "./pages/Home";
import Snacks from "./pages/Snacks";
import SnacksPage from "./pages/SnacksPage";
import ItemsPage from "./pages/ItemsPage";

import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";

import Billing from "./pages/Billing";
import BillingLogin from "./pages/BillingLogin";
import StaffLogin from "./pages/StaffLogin";

import MobileSignup from "./pages/MobileSignup";
import GoogleCallback from "./pages/GoogleCallback";

import About from "./pages/About";
import ContactUs from "./pages/ContactUs";
import Services from "./pages/Services";
import SubscriptionPage from "./pages/SubscriptionPage";
import WhyUs from "./pages/WhyUs";
import Welcome from "./pages/Welcome";
import Profile from "./pages/Profile";

/* ================= OPTIONAL ================= */
import ProtectedRoute from "./components/ProtectedRoute";
import WelcomeGuard from "./components/WelcomeGuard";
import QuickCheckoutModal from "./components/QuickCheckoutModal";
import { useCart } from "./context/CartContext";

export default function App() {
  /* ================= GLOBAL AUTH MODAL ================= */
  const [showLogin, setShowLogin] = useState(false);

  const openLogin = () => setShowLogin(true);
  const closeLogin = () => setShowLogin(false);

  return (
    <AuthProvider>
      <JWTProvider>
        <CartProvider onAuthRequired={openLogin}>
          <NavbarProvider>
            <AppContent 
              showLogin={showLogin} 
              openLogin={openLogin} 
              closeLogin={closeLogin} 
            />
          </NavbarProvider>
        </CartProvider>
      </JWTProvider>
    </AuthProvider>
  );
}

function AppContent({ showLogin, openLogin, closeLogin }) {
  return (
    <AppContentInner 
      showLogin={showLogin}
      openLogin={openLogin}
      closeLogin={closeLogin}
    />
  );
}

// Inner component that can safely use useCart
function AppContentInner({ showLogin, openLogin, closeLogin }) {
  const { isAuthenticated, authOnboarding, clearAuthOnboarding } = useAuth();
  const { checkoutOpen, closeCheckout, placeOrderAsync, clearPendingCheckout } = useCart();
  const handleLoginClose = () => {
    const hasToken = Boolean(localStorage.getItem("access_token"));
    if (!isAuthenticated && !hasToken) {
      clearPendingCheckout?.();
    }
    closeLogin();
  };
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">

      {/* ================= NAVBAR ================= */}
      <PremiumNavbar onLoginClick={openLogin} />

      {/* ================= ROUTES ================= */}
      <main>
        <Routes>
          {/* PUBLIC */}
          <Route path="/" element={<Home onLoginClick={openLogin} />} />
          <Route path="/snacks" element={<Snacks />} />
          <Route path="/snacks/:id" element={<SnacksPage />} />
          <Route path="/items" element={<ItemsPage />} />

          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/services" element={<Services />} />
          <Route path="/why-us" element={<WhyUs />} />
          <Route path="/subscription" element={<SubscriptionPage />} />
          <Route
            path="/welcome"
            element={
              <WelcomeGuard>
                <Welcome />
              </WelcomeGuard>
            }
          />

          {/* AUTH HELPERS */}
          <Route path="/signup" element={<MobileSignup />} />
          <Route path="/auth/google/callback" element={<GoogleCallback />} />
          <Route path="/billing/login" element={<BillingLogin />} />
          <Route path="/staff/login" element={<StaffLogin />} />

          {/* PROTECTED */}
          <Route
            path="/orders"
            element={
              <ProtectedRoute onAuthRequired={openLogin}>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute onAuthRequired={openLogin}>
                <OrderDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute onAuthRequired={openLogin}>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/billing"
            element={
              <ProtectedRoute onAuthRequired={openLogin}>
                <Billing />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      {/* ================= GLOBAL LOGIN MODAL ================= */}
      <AccountModal
        open={showLogin}
        onClose={handleLoginClose}
        onSuccess={closeLogin}
      />

      <AuthOnboardingModal
        open={authOnboarding?.open}
        requirements={authOnboarding}
        onClose={clearAuthOnboarding}
      />

      {/* ================= FLOATING CART ================= */}
      <FloatingCart />

      {/* ================= CHECKOUT MODAL ================= */}
      <QuickCheckoutModal
        open={checkoutOpen}
        onClose={closeCheckout}
        onPlace={placeOrderAsync}
        onAuthRequired={openLogin}
      />

      {/* ================= GLOBAL NOTIFICATIONS ================= */}
      <NotificationCenter />
    </div>
  );
}
