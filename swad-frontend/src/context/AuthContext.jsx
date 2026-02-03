import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api';
import { useTheme } from './ThemeContext';

const AuthContext = createContext();

export { AuthContext };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const [isGuest, setIsGuest] = useState(false);
  const [postLoginRedirect, setPostLoginRedirect] = useState(null);
  const [authOnboarding, setAuthOnboarding] = useState({
    open: false,
    requirePhone: false,
    requireAddress: false,
    source: null,
  });

  const { setTheme } = useTheme();

  // Fetch user profile data including theme
  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/customers/user/');
      return response?.data || response;
    } catch (error) {
      console.warn('Failed to fetch user profile:', error);
      return null;
    }
  };

  const fetchCustomerProfile = async () => {
    try {
      const response = await api.get('/customers/me/');
      const data = response?.data || response;
      if (data) {
        const merged = { ...(user || {}), ...data };
        localStorage.setItem('user_data', JSON.stringify(merged));
        setUser(merged);
      }
      return data ? { ...(user || {}), ...data } : null;
    } catch (error) {
      console.warn('Failed to fetch customer profile:', error);
      return null;
    }
  };

  const clearAuthOnboarding = () => {
    setAuthOnboarding({
      open: false,
      requirePhone: false,
      requireAddress: false,
      source: null,
    });
  };

  // Set post-login redirect URL
  const setPostLoginRedirectUrl = (url) => {
    setPostLoginRedirect(url);
  };

  // Initialize auth state from localStorage
  useEffect(() => {
    const accessToken = localStorage.getItem('access_token');
    const refreshToken = localStorage.getItem('refresh_token');
    const userData = localStorage.getItem('user_data');

    if (accessToken && userData) {
      try {
        const parsedUserData = JSON.parse(userData);
        setUser(parsedUserData);
        setIsAuthenticated(true);
      } catch (e) {
        // Invalid user data, clear tokens
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_data');
      }
    }

    setChecking(false);
  }, []);

  // Sync theme after user loads
  useEffect(() => {
    if (user?.theme) {
      setTheme(user.theme);
    }
  }, [user, setTheme]);

  // Send OTP to phone number
  const sendOTP = async (phone) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/send-otp/', { phone });
      return response?.data || response;
    } catch (error) {
      setError(error.message || 'Failed to send OTP');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP and login
  const login = async (phone, otp, rememberMe = false) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/verify-otp/', {
        phone,
        code: otp,
        remember_me: rememberMe
      });
      const responseData = response?.data || response;

      if (responseData.success) {
        // Store tokens
        localStorage.setItem('access_token', responseData.access);
        localStorage.setItem('refresh_token', responseData.refresh);

        // Store customer data initially
        localStorage.setItem('user_data', JSON.stringify(responseData.customer));
        setUser(responseData.customer);
        setIsAuthenticated(true);

        // Fetch and store user profile data (including theme)
        const userProfile = await fetchUserProfile();
        if (userProfile) {
          const updatedUserData = { ...response.customer, theme: userProfile.theme };
          localStorage.setItem('user_data', JSON.stringify(updatedUserData));
          setUser(updatedUserData);
        }

        return responseData;
      } else {
        throw new Error(responseData.error || 'Login failed');
      }
    } catch (error) {
      setError(error.message || 'Login failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Complete user profile
  const completeProfile = async (name, email) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/complete-profile/', {
        name,
        email
      });
      const responseData = response?.data || response;

      if (responseData.success) {
        // Update stored user data
        const updatedUser = { ...user, ...responseData.customer };
        localStorage.setItem('user_data', JSON.stringify(updatedUser));
        setUser(updatedUser);

        return responseData;
      } else {
        throw new Error(responseData.error || 'Profile update failed');
      }
    } catch (error) {
      setError(error.message || 'Profile update failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Firebase login
  const firebaseLogin = async (idToken, rememberMe = false) => {
    setLoading(true);
    setError(null);

    try {
      console.log('Sending Firebase ID token to backend...');
      const response = await api.post('/auth/jwt/firebase/', {
        id_token: idToken,
        remember_me: rememberMe
      });

      console.log('Firebase login response:', response);

      // Handle the response - check if it's in the expected format
      const responseData = response.data || response;
      
      if (!responseData) {
        throw new Error('No response data received from server');
      }

      // Check if there was an error in the response
      if (responseData.error) {
        throw new Error(responseData.error);
      }

      // Validate that we have the required tokens
      if (!responseData.access || !responseData.refresh) {
        console.error('Missing tokens in response:', {
          hasAccess: !!responseData.access,
          hasRefresh: !!responseData.refresh,
          responseData
        });
        throw new Error('Invalid response format: Missing access or refresh token');
      }

      // Store tokens
      localStorage.setItem('access_token', responseData.access);
      localStorage.setItem('refresh_token', responseData.refresh);

      // Store user data initially
      const initialUserData = responseData.user || responseData.customer;
      if (!initialUserData) {
        console.warn('No user/customer data in response');
      }
      localStorage.setItem('user_data', JSON.stringify(initialUserData || {}));
      setUser(initialUserData || {});
      setIsAuthenticated(true);

      const isNewCustomer = responseData.is_new_customer || responseData.isNew;
      const customer = responseData.customer || {};
      const needsPhone = !customer.phone;
      const needsAddress = customer.has_address === false;
      if (isNewCustomer || needsPhone || needsAddress) {
        setAuthOnboarding({
          open: true,
          requirePhone: true,
          requireAddress: true,
          source: 'google',
        });
      }

      // Fetch and store user profile data (including theme)
      try {
        const userProfile = await fetchUserProfile();
        if (userProfile) {
          const updatedUserData = { ...initialUserData, theme: userProfile.theme };
          localStorage.setItem('user_data', JSON.stringify(updatedUserData));
          setUser(updatedUserData);
        }
      } catch (profileError) {
        console.warn('Failed to fetch user profile:', profileError);
        // Continue anyway, we have the basic user data
      }

      return responseData;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Firebase login failed';
      console.error('Firebase login error:', {
        message: errorMessage,
        response: error.response?.data,
        fullError: error
      });
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Staff login (username/password) - Mock implementation
  const staffLogin = async (username, password) => {
    setLoading(true);
    setError(null);

    try {
      // Mock staff authentication - in production, this would call the backend
      const mockStaff = [
        { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' },
        { username: 'cashier', password: 'cashier123', role: 'cashier', name: 'Cashier User' },
        { username: 'manager', password: 'manager123', role: 'manager', name: 'Manager User' }
      ];

      const staff = mockStaff.find(s => s.username === username && s.password === password);

      if (!staff) {
        throw new Error('Invalid username or password');
      }

      // Create mock tokens and user data
      const mockUser = {
        id: staff.username,
        username: staff.username,
        name: staff.name,
        role: staff.role,
        is_staff: true
      };

      // Store mock data
      localStorage.setItem('access_token', `mock_staff_token_${staff.username}`);
      localStorage.setItem('refresh_token', `mock_staff_refresh_${staff.username}`);
      localStorage.setItem('user_data', JSON.stringify(mockUser));

      setUser(mockUser);
      setIsAuthenticated(true);

      return { user: mockUser, role: staff.role };
    } catch (error) {
      setError(error.message || 'Staff login failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Signup (alias for login for new users)
  const signup = login;

  // Logout
  const logout = () => {
    try {
      api.post('/auth/logout/');
    } catch (error) {
      console.warn('Logout request failed:', error);
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_data');

    setUser(null);
    setIsAuthenticated(false);
    setError(null);
    clearAuthOnboarding();
  };

  // Refresh authentication
  const refreshAuth = async () => {
    // This would typically refresh the JWT token
    // For now, just check if we still have valid tokens
    const accessToken = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user_data');

    if (accessToken && userData) {
      try {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      } catch (e) {
        logout();
      }
    } else {
      logout();
    }
  };

  const value = {
    user,
    isAuthenticated,
    checking,
    error,
    loading,
    isGuest,
    postLoginRedirect,
    setPostLoginRedirect,
    setPostLoginRedirectUrl,
    authOnboarding,
    clearAuthOnboarding,
    refreshCustomer: fetchCustomerProfile,
    sendOTP,
    login,
    logout,
    logoutUser: logout,
    signup,
    completeProfile,
    firebaseLogin,
    googleLogin: firebaseLogin,
    staffLogin,
    refreshAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
