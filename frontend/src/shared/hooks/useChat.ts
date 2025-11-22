// Chat hooks

import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import {
    getChatThreads,
    createChatThread,
    getChatMessages,
    getLatestMessages,
    sendMessage,
    deleteChatThread,
    CreateThreadRequest,
    ChatThread,
    ChatMessage,
} from '../api/chatApi';

export function useChatThreads() {
    return useQuery({
        queryKey: ['chat-threads'],
        queryFn: getChatThreads,
        staleTime: 2 * 60 * 1000, // 2 minutes
    });
}

export function useCreateChatThread() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateThreadRequest) => createChatThread(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
        },
    });
}

export function useChatMessages(threadId: string, enabled = true) {
    return useInfiniteQuery({
        queryKey: ['chat-messages', threadId],
        queryFn: async ({ pageParam = 0 }) => {
            const messages = await getChatMessages(threadId, 50, pageParam);
            return messages;
        },
        getNextPageParam: (lastPage, pages) => {
            // If we got less than 50 messages, we've reached the end
            return lastPage.length === 50 ? pages.length * 50 : undefined;
        },
        enabled: enabled && !!threadId,
        staleTime: 2 * 60 * 1000, // 2 minutes
    });
}

export function useLatestMessages(threadId: string, enabled = true) {
    return useQuery({
        queryKey: ['chat-messages-latest', threadId],
        queryFn: () => getLatestMessages(threadId),
        enabled: enabled && !!threadId,
        staleTime: 1 * 60 * 1000, // 1 minute
    });
}

export function useSendMessage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ threadId, message }: { threadId: string; message: string }) =>
            sendMessage(threadId, message),
        onSuccess: (data, variables) => {
            // Invalidate messages to refetch
            queryClient.invalidateQueries({ queryKey: ['chat-messages', variables.threadId] });
            queryClient.invalidateQueries({ queryKey: ['chat-messages-latest', variables.threadId] });
            queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
        },
    });
}

export function useDeleteChatThread() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (threadId: string) => deleteChatThread(threadId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
        },
    });
}

