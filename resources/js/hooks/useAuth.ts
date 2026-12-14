import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ensureCsrf } from '@/lib/api';
import type { User } from '@/lib/types';

const KEY = ['auth', 'me'];

export function useUser() {
    return useQuery({
        queryKey: KEY,
        queryFn: async (): Promise<User | null> => {
            const { data } = await api.get<{ user: User | null }>('/session');
            return data.user;
        },
        staleTime: 5 * 60_000,
        retry: false,
    });
}

export function useLogin() {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async (payload: { email: string; password: string; remember: boolean }) => {
            await ensureCsrf();
            const { data } = await api.post('/login', payload);
            return data.user as User;
        },
        onSuccess: (user) => {
            client.clear();
            client.setQueryData(KEY, user);
        },
    });
}

export function useLogout() {
    const client = useQueryClient();
    return useMutation({
        mutationFn: () => api.post('/logout'),
        onSettled: () => {
            client.clear();
            client.setQueryData(KEY, null);
        },
    });
}
