'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { authApi } from '@/lib/api';
import { useNavigation } from '@/components/navigation/NavigationContext';

interface User {
  email: string;
  role?: string;
  isEmailVerified?: boolean;
  onboardingCompleted?: boolean;
}

interface UserStatus {
  id: string;
  email: string;
  isEmailVerified: boolean;
  onboardingCompleted: boolean;
  profileCompletionPercentage: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; message?: string }>;
  loginWithGoogle: (
    idToken: string,
  ) => Promise<{ success: boolean; message?: string }>;
  register: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  verifyEmail: (
    token: string,
  ) => Promise<{ success: boolean; message: string }>;
  getUserStatus: () => Promise<UserStatus | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { setIsAuthenticated, setUserRole } = useNavigation();

  // Helper: decode a JWT and extract the `email` claim (best-effort)
  const getEmailFromJwt = (token: string): string | null => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      // Pad base64 string if required
      const pad = b64.length % 4;
      const b64Padded = pad ? b64 + '='.repeat(4 - pad) : b64;
      const jsonStr =
        typeof atob === 'function'
          ? atob(b64Padded)
          : Buffer.from(b64Padded, 'base64').toString('binary');
      const payload: unknown = JSON.parse(jsonStr);
      if (
        payload &&
        typeof payload === 'object' &&
        'email' in payload &&
        typeof (payload as { email?: unknown }).email === 'string'
      ) {
        return (payload as { email: string }).email;
      }
      return null;
    } catch {
      return null;
    }
  };

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = Cookies.get('auth_token');
        if (token) {
          const userEmail = Cookies.get('user_email') || '';
          const userRole = Cookies.get('user_role') || undefined;

          setUser({ email: userEmail, role: userRole });
          setIsAuthenticated(true);
          setUserRole(userRole);
        } else {
          setUser(null);
          setIsAuthenticated(false);
          setUserRole(undefined);
        }
      } catch (error: unknown) {
        console.error('Auth check failed:', String(error));
        Cookies.remove('auth_token', { path: '/' });
        Cookies.remove('user_email', { path: '/' });
        Cookies.remove('user_role', { path: '/' });

        setUser(null);
        setIsAuthenticated(false);
        setUserRole(undefined);
      } finally {
        setIsLoading(false);
      }
    };

    void checkAuth();
  }, [setIsAuthenticated, setUserRole]);

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login(email, password);

      if (response.token) {
        // Cookie configuration for security
        const cookieOptions = {
          expires: 7, // 7 days
          sameSite: 'Lax' as const, // CSRF protection
          secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
          path: '/', // Available site-wide
        };

        // Store token and user info in cookies
        Cookies.set('auth_token', response.token, cookieOptions);
        Cookies.set('user_email', email, cookieOptions);

        const userRole = 'user'; // Replace with decoded JWT role if available
        Cookies.set('user_role', userRole, cookieOptions);

        setUser({ email, role: userRole });
        setIsAuthenticated(true);
        setUserRole(userRole);

        return { success: true };
      } else {
        return { success: false, message: response.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);

      // Extract meaningful error message from API error
      let errorMessage = 'An error occurred during login';

      if (error instanceof Error) {
        // Check if it's the email verification error
        if (
          error.message.includes('Please verify your email') ||
          error.message.includes('verify your email') ||
          error.message.includes('403 Forbidden')
        ) {
          errorMessage =
            'Your email address is not verified. Please check your email inbox and click the verification link before logging in.';
        } else if (
          error.message.includes('401') ||
          error.message.includes('Unauthorized')
        ) {
          errorMessage =
            'Invalid email or password. Please check your credentials.';
        } else {
          // For other API errors, try to extract the message
          const apiErrorMatch = error.message.match(/"message":"([^"]+)"/);
          if (apiErrorMatch) {
            errorMessage = apiErrorMatch[1];
          }
        }
      }

      return { success: false, message: errorMessage };
    }
  };

  const loginWithGoogle = async (idToken: string) => {
    try {
      // Verify with your backend; it returns your app's JWT + user info
      const response = await authApi.googleVerifyToken(idToken);
      if (!response?.token) {
        return {
          success: false,
          message: response?.message || 'Google login failed',
        };
      }

      // Same cookie policy as your email/password login
      const cookieOptions = {
        expires: 7,
        sameSite: 'Lax' as const,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
      };

      Cookies.set('auth_token', response.token, cookieOptions);

      // Derive email from backend response or ID token as a fallback
      const emailFromResponse =
        typeof response.email === 'string' ? response.email : undefined;
      const emailFromIdToken = getEmailFromJwt(idToken) || undefined;
      const email = emailFromResponse ?? emailFromIdToken ?? '';

      if (email) {
        Cookies.set('user_email', email, cookieOptions);
      }

      const role = String(response.role || 'user');
      Cookies.set('user_role', role, cookieOptions);

      setUser({
        email: email || Cookies.get('user_email') || '',
        role,
      });
      setIsAuthenticated(true);
      setUserRole(role);

      return { success: true };
    } catch (error) {
      console.error('Google login error:', error);
      return { success: false, message: String(error) };
    }
  };

  const register = async (email: string, password: string) => {
    try {
      const response = await authApi.register(email, password);

      if (response.message && String(response.message).includes('successful')) {
        return { success: true, message: String(response.message) };
      } else {
        return {
          success: false,
          message: String(response.message) || 'Registration failed',
        };
      }
    } catch (error: unknown) {
      console.error('Registration error:', String(error));
      return {
        success: false,
        message: 'An error occurred during registration',
      };
    }
  };

  const logout = () => {
    // Remove all auth cookies
    Cookies.remove('auth_token', { path: '/' });
    Cookies.remove('user_email', { path: '/' });
    Cookies.remove('user_role', { path: '/' });

    setUser(null);
    setIsAuthenticated(false);
    setUserRole(undefined);
    router.push('/');
  };

  const verifyEmail = async (token: string) => {
    try {
      const response = await authApi.verifyEmail(token);
      if (response.success) {
        return { success: true, message: String(response.message) };
      } else {
        return { success: false, message: String(response.message) };
      }
    } catch (error: unknown) {
      console.error('Email verification error:', String(error));
      return { success: false, message: 'Email verification failed' };
    }
  };

  const getUserStatus = async (): Promise<UserStatus | null> => {
    const token = Cookies.get('auth_token');
    if (!token) return null;

    try {
      const response = await authApi.getUserStatus(token);
      if (response.success && response.data) {
        // Update user state with status info
        setUser((prev) => {
          const emailFromStatus = response.data?.email;
          if (prev) {
            return {
              ...prev,
              email: prev.email || emailFromStatus || '',
              isEmailVerified: response.data?.isEmailVerified,
              onboardingCompleted: response.data?.onboardingCompleted,
            };
          }
          // If no previous user (e.g., fresh load with token only), hydrate minimal info
          return {
            email: emailFromStatus || Cookies.get('user_email') || '',
            role: Cookies.get('user_role') || undefined,
            isEmailVerified: response.data?.isEmailVerified,
            onboardingCompleted: response.data?.onboardingCompleted,
          };
        });

        return response.data as UserStatus;
      }
    } catch (error) {
      console.error('Failed to get user status:', error);
    }
    return null;
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    loginWithGoogle,
    register,
    logout,
    verifyEmail,
    getUserStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
