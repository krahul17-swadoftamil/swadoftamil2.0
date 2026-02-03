import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult } from 'firebase/auth';

const GoogleSignInButton = ({ className = "", postLoginRedirect = null, rememberMe = false, onSuccess, onError }) => {
  const { firebaseLogin, setPostLoginRedirectUrl, loading } = useAuth();
  const [isInitializing, setIsInitializing] = useState(false);

  // Check Firebase initialization on mount
  useEffect(() => {
    if (!auth) {
      console.error('Firebase auth not initialized');
    } else {
      console.log('Firebase auth initialized successfully');
    }

    // Handle redirect result on page load
    const handleRedirectResult = async () => {
      // Skip redirect handling in development mode
      if (import.meta.env.DEV) {
        return;
      }
      
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          console.log('Redirect authentication successful:', result.user.email);

          // Get the ID token
          const idToken = await result.user.getIdToken();
          console.log('Got ID token from redirect, sending to backend...');

          // Send to backend
          const loginResult = await firebaseLogin(idToken, rememberMe);
          console.log('Backend authentication successful');

          // Call success callback
          onSuccess?.(loginResult);
        }
      } catch (error) {
        console.error('Redirect authentication failed:', error);
        if (onError) {
          onError('Google Sign-In failed. Please try again.');
        }
      }
    };

    handleRedirectResult();
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      console.log('Starting Google Sign In...');

      // For development, skip Firebase authentication and use mock
      if (import.meta.env.DEV) {
        console.log('Development mode: Using mock authentication');
        setIsInitializing(true);
        
        // Create a mock ID token
        const mockIdToken = `mock_token_${Date.now()}`;
        
        // Send to backend
        const loginResult = await firebaseLogin(mockIdToken, rememberMe);
        console.log('Mock authentication successful');
        
        // Call success callback
        onSuccess?.(loginResult);
        return;
      }

      // Check if Firebase is initialized
      if (!auth) {
        const errorMessage = 'Google Sign-In is not available. Please try signing in with your mobile number.';
        if (onError) {
          onError(errorMessage);
        }
        return;
      }

      setIsInitializing(true);

      // Track social login attempt
      if (window.gtag) {
        window.gtag('event', 'social_login_attempt', {
          method: 'google',
          remember_me: rememberMe
        });
      }

      // Set post-login redirect if provided
      if (postLoginRedirect) {
        setPostLoginRedirectUrl(postLoginRedirect);
      }

      console.log('Creating Google Auth Provider...');
      // Firebase Google sign in
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');

      let result;
      try {
        console.log('Attempting popup authentication...');
        // Try popup first
        result = await signInWithPopup(auth, provider);
      } catch (popupError) {
        console.log('Popup failed, trying redirect...', popupError.code);

        // If popup is blocked or fails, try redirect
        if (popupError.code === 'auth/popup-blocked' ||
            popupError.code === 'auth/cancelled-popup-request' ||
            popupError.code === 'auth/popup-closed-by-user') {

          console.log('Using redirect authentication as fallback...');
          await signInWithRedirect(auth, provider);

          // The redirect will navigate away, so we don't need to continue
          // The result will be handled on page reload
          return;
        } else {
          // Re-throw other popup errors
          throw popupError;
        }
      }

      console.log('Google Sign In successful:', result.user.email);

      // Get the ID token
      const idToken = await result.user.getIdToken();
      console.log('Got ID token, sending to backend...');

      // Send to backend
      try {
        const loginResult = await firebaseLogin(idToken, rememberMe);
        console.log('Backend authentication successful');

        // Call success callback
        onSuccess?.(loginResult);

        // Track successful login
        if (window.gtag) {
          window.gtag('event', 'login', {
            method: 'google'
          });
        }
      } catch (backendError) {
        console.error('Backend authentication failed:', {
          message: backendError.message,
          response: backendError.response?.data,
          fullError: backendError
        });
        throw backendError;
      }
    } catch (error) {
      console.error('Firebase Google login failed:', {
        code: error.code,
        message: error.message,
        fullError: error
      });
      
      // Handle user-initiated cancellations gracefully
      if (error.code === 'auth/cancelled-popup-request' || 
          error.code === 'auth/popup-closed-by-user') {
        // User cancelled the popup - this is not an error, just user choice
        console.log('User cancelled Google sign-in:', error.code);
        return; // Don't call error callback for cancelled requests
      }
      
      if (error.code === 'auth/popup-blocked') {
        // Popup blocked by browser - try redirect instead
        console.log('Popup blocked, attempting redirect...');
        try {
          await signInWithRedirect(auth, provider);
          // The redirect will navigate away, so we don't return an error
          return;
        } catch (redirectError) {
          const blockedMessage = 'Google sign-in popup was blocked and redirect failed. Please allow popups for this site or try signing in with your mobile number.';
          if (onError) {
            onError(blockedMessage);
          }
          return;
        }
      }

      // Handle Firebase configuration errors
      if (error.code === 'auth/invalid-api-key' || error.code === 'auth/missing-api-key') {
        const configMessage = 'Google Sign-In is not properly configured. Please try signing in with your mobile number instead.';
        if (onError) {
          onError(configMessage);
        }
        return;
      }

      // Handle network errors
      if (error.code === 'auth/network-request-failed') {
        const networkMessage = 'Network error. Please check your internet connection and try again.';
        if (onError) {
          onError(networkMessage);
        }
        return;
      }

      // Handle Firebase project configuration errors
      if (error.code === 'auth/operation-not-allowed') {
        const configMessage = 'Google Sign-In is not enabled for this project. Please contact support or use your mobile number to sign in.';
        if (onError) {
          onError(configMessage);
        }
        return;
      }

      // Handle invalid client configuration
      if (error.code === 'auth/invalid-client-id' || error.code === 'auth/invalid-client') {
        const clientMessage = 'Google Sign-In configuration error. Please try signing in with your mobile number instead.';
        if (onError) {
          onError(clientMessage);
        }
        return;
      }

      // Show user-friendly error message for other errors
      const errorMessage = error.message || 'Google login failed. Please try again or use your mobile number.';
      
      // Call error callback if provided, otherwise show a simple message
      if (onError) {
        onError(errorMessage);
      } else {
        // Fallback: show error in a non-intrusive way (could be replaced with toast)
        console.warn('Google login error:', errorMessage);
      }
      
      // Track failed login
      if (window.gtag) {
        window.gtag('event', 'social_login_failed', {
          method: 'google',
          error: error.message
        });
      }
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <button
      onClick={handleGoogleSignIn}
      disabled={loading || isInitializing}
      className={`w-full flex items-center justify-center gap-3 px-6 py-3 bg-white text-black rounded-xl font-semibold transition-all duration-200 ${
        loading || isInitializing 
          ? 'opacity-70 cursor-not-allowed' 
          : 'hover:bg-gray-50 active:scale-95'
      } ${className}`}
      type="button"
    >
      {(loading || isInitializing) ? (
        <>
          <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
          {loading ? 'Signing in...' : 'Loading...'}
        </>
      ) : (
        <>
          <img src="/google.svg" alt="Google" className="w-5 h-5" />
          Continue with Google
        </>
      )}
    </button>
  );
};

export default GoogleSignInButton;
