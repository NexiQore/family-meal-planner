// Profile management hook

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile, updateProfile, UpdateProfileRequest, Profile } from '../api/profileApi';

export function useProfile() {
    return useQuery({
        queryKey: ['profile'],
        queryFn: getProfile,
        staleTime: 10 * 60 * 1000, // 10 minutes
    });
}

export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: UpdateProfileRequest) => updateProfile(data),
        onSuccess: (data: Profile) => {
            queryClient.setQueryData(['profile'], data);
            queryClient.invalidateQueries({ queryKey: ['profile'] });
        },
    });
}

