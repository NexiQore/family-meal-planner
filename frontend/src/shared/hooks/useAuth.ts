// Authentication hook

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { register, login, getCurrentUser, AuthResponse, RegisterRequest, LoginRequest } from '../api/authApi';

export function useAuth() {
  const queryClient = useQueryClient();

  const registerMutation = useMutation({
    mutationFn: (data: RegisterRequest) => register(data),
    onSuccess: (data: AuthResponse) => {
      localStorage.setItem('token', data.token);
      queryClient.setQueryData(['user'], data);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => login(data),
    onSuccess: (data: AuthResponse) => {
      localStorage.setItem('token', data.token);
      queryClient.setQueryData(['user'], data);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const logout = () => {
    localStorage.removeItem('token');
    queryClient.setQueryData(['user'], null);
    queryClient.clear();
  };

  const { data: user, isLoading, error } = useQuery({
    queryKey: ['user'],
    queryFn: getCurrentUser,
    retry: false,
    enabled: !!localStorage.getItem('token'),
  });

  return {
    user,
    isLoading,
    error,
    register: registerMutation.mutate,
    login: loginMutation.mutate,
    logout,
    isRegistering: registerMutation.isPending,
    isLoggingIn: loginMutation.isPending,
  };
}

