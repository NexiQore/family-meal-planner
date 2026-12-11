// Chat API client

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface ChatThread {
    id: string;
    title: string;
    description?: string;
    chat_type: string;
    updated_at: string;
    message_count: number;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    message: string;
    created_at: string;
}

export interface CreateThreadRequest {
  title: string;
  description?: string;
  chat_type: 'planning' | 'chefkoch' | 'shopping' | 'custom';
  context_data?: Record<string, any>;
}

export interface SendMessageResponse {
    user_message: ChatMessage;
    assistant_message: ChatMessage;
}

function getAuthHeaders() {
    const token = localStorage.getItem('token');
    if (!token) {
        throw new Error('Kein Anmeldeschlüssel gefunden');
    }
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    };
}

export async function getChatThreads(): Promise<ChatThread[]> {
    const response = await fetch(`${API_BASE_URL}/chat/threads`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Laden der Chats');
    }

    return response.json();
}

export async function createChatThread(data: CreateThreadRequest): Promise<ChatThread> {
    const response = await fetch(`${API_BASE_URL}/chat/threads`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Erstellen des Chats');
    }

    return response.json();
}

export async function getChatThread(threadId: string): Promise<ChatThread> {
    const response = await fetch(`${API_BASE_URL}/chat/threads/${threadId}`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Laden des Chats');
    }

    return response.json();
}

export async function getChatMessages(threadId: string, limit = 50, offset = 0): Promise<ChatMessage[]> {
    const response = await fetch(
        `${API_BASE_URL}/chat/threads/${threadId}/messages?limit=${limit}&offset=${offset}`,
        {
            headers: getAuthHeaders(),
        }
    );

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Laden der Nachrichten');
    }

    return response.json();
}

export async function getLatestMessages(threadId: string): Promise<ChatMessage[]> {
    const response = await fetch(`${API_BASE_URL}/chat/threads/${threadId}/messages/latest`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Laden der Nachrichten');
    }

    return response.json();
}

export async function sendMessage(threadId: string, message: string): Promise<SendMessageResponse> {
    const response = await fetch(`${API_BASE_URL}/chat/threads/${threadId}/messages`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ message }),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Senden der Nachricht');
    }

    return response.json();
}

export async function deleteChatThread(threadId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/chat/threads/${threadId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Löschen des Chats');
    }
}
