import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import type { User } from '@shared/schema';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sendOtp: (identifier: string) => Promise<void>;
  verifyOtp: (identifier: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Get current user
  const { data: userData, isLoading, error } = useQuery<{ user: User }>({
    queryKey: ['/api/user/me'],
    enabled: true,
    retry: false
  });

  useEffect(() => {
    if (userData?.user) {
      setIsAuthenticated(true);
    } else if (error) {
      setIsAuthenticated(false);
    }
  }, [userData, error]);

  // Send OTP mutation
  const sendOtpMutation = useMutation({
    mutationFn: async (identifier: string) => {
      const response = await apiRequest('POST', '/api/auth/send-otp', { identifier });
      return response.json();
    }
  });

  // Verify OTP mutation
  const verifyOtpMutation = useMutation({
    mutationFn: async ({ identifier, otp }: { identifier: string; otp: string }) => {
      const response = await apiRequest('POST', '/api/auth/verify-otp', { identifier, otp });
      return response.json();
    },
    onSuccess: (data) => {
      setIsAuthenticated(true);
      queryClient.setQueryData(['/api/user/me'], data);
      queryClient.invalidateQueries({ queryKey: ['/api/user/me'] });
    }
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/auth/logout');
      return response.json();
    },
    onSuccess: () => {
      setIsAuthenticated(false);
      queryClient.clear();
      window.location.href = '/login';
    }
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (updates: Partial<User>) => {
      const response = await apiRequest('PUT', '/api/user/profile', updates);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/user/me'], data);
      queryClient.invalidateQueries({ queryKey: ['/api/user/me'] });
    }
  });

  const value: AuthContextType = {
    user: userData?.user || null,
    isLoading: isLoading || sendOtpMutation.isPending || verifyOtpMutation.isPending || logoutMutation.isPending,
    isAuthenticated,
    sendOtp: async (identifier: string) => {
      await sendOtpMutation.mutateAsync(identifier);
    },
    verifyOtp: async (identifier: string, otp: string) => {
      await verifyOtpMutation.mutateAsync({ identifier, otp });
    },
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
    updateProfile: async (updates: Partial<User>) => {
      await updateProfileMutation.mutateAsync(updates);
    }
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
