import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Category, RestaurantInfo } from '@/lib/types';
import { useLocale } from './useLocale';

export function useRestaurant() {
    return useQuery({
        queryKey: ['restaurant'],
        queryFn: async () => (await api.get<RestaurantInfo>('/restaurant')).data,
        staleTime: 5 * 60_000,
    });
}

export function useMenu() {
    const locale = useLocale();
    return useQuery({
        queryKey: ['menu', locale],
        queryFn: async () => (await api.get<{ data: Category[] }>('/menu')).data.data,
        staleTime: 2 * 60_000,
    });
}
