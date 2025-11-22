// Meal planning hooks

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getPlannedMeals,
    getPlannedMeal,
    createPlannedMeal,
    updatePlannedMeal,
    deletePlannedMeal,
    PlannedMeal,
    CreatePlannedMealRequest,
    UpdatePlannedMealRequest,
} from '../api/mealApi';

export function usePlannedMeals(startDate: string, endDate: string) {
    return useQuery({
        queryKey: ['planned-meals', startDate, endDate],
        queryFn: () => getPlannedMeals(startDate, endDate),
        enabled: !!startDate && !!endDate,
        staleTime: 2 * 60 * 1000, // 2 minutes
    });
}

export function usePlannedMeal(mealId: string, enabled = true) {
    return useQuery({
        queryKey: ['planned-meal', mealId],
        queryFn: () => getPlannedMeal(mealId),
        enabled: enabled && !!mealId,
        staleTime: 2 * 60 * 1000,
    });
}

export function useCreatePlannedMeal() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreatePlannedMealRequest) => createPlannedMeal(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['planned-meals'] });
        },
    });
}

export function useUpdatePlannedMeal() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ mealId, data }: { mealId: string; data: UpdatePlannedMealRequest }) =>
            updatePlannedMeal(mealId, data),
        onSuccess: (data: PlannedMeal) => {
            queryClient.invalidateQueries({ queryKey: ['planned-meals'] });
            queryClient.invalidateQueries({ queryKey: ['planned-meal', data.id] });
        },
    });
}

export function useDeletePlannedMeal() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (mealId: string) => deletePlannedMeal(mealId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['planned-meals'] });
        },
    });
}

