// Reusable Chat Interface Component

import { useState, useRef, useEffect } from 'react';
import {
    Box,
    Paper,
    TextField,
    IconButton,
    Typography,
    CircularProgress,
    Alert,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useChatMessages, useSendMessage } from '../../shared/hooks/useChat';
import { ChatMessage } from '../../shared/api/chatApi';

interface ChatInterfaceProps {
    threadId: string;
    height?: string;
}

export default function ChatInterface({ threadId, height = '500px' }: ChatInterfaceProps) {
    const [inputMessage, setInputMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { data: messagesData, isLoading } = useChatMessages(threadId);
    const sendMessage = useSendMessage();

    // Flatten messages from infinite query
    const messages: ChatMessage[] = messagesData?.pages.flat() || [];

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!inputMessage.trim() || sendMessage.isPending) return;

        const message = inputMessage.trim();
        setInputMessage('');

        try {
            await sendMessage.mutateAsync({ threadId, message });
        } catch (error) {
            // Error handling is done by the mutation
            console.error('Send message error:', error);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height }}>
            {/* Messages Area */}
            <Box
                sx={{
                    flex: 1,
                    overflowY: 'auto',
                    p: 2,
                    bgcolor: 'background.default',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    mb: 1,
                }}
            >
                {isLoading && messages.length === 0 ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <CircularProgress />
                    </Box>
                ) : messages.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
                        Noch keine Nachrichten. Starte die Unterhaltung!
                    </Typography>
                ) : (
                    <>
                        {messages.map((message) => (
                            <Box
                                key={message.id}
                                sx={{
                                    display: 'flex',
                                    justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
                                    mb: 2,
                                }}
                            >
                                <Paper
                                    elevation={1}
                                    sx={{
                                        p: 2,
                                        maxWidth: '75%',
                                        bgcolor: message.role === 'user' ? 'primary.main' : 'grey.100',
                                        color: message.role === 'user' ? 'primary.contrastText' : 'text.primary',
                                    }}
                                >
                                    <Typography variant="body1">{message.message}</Typography>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            display: 'block',
                                            mt: 0.5,
                                            opacity: 0.7,
                                            fontSize: '0.7rem',
                                        }}
                                    >
                                        {new Date(message.created_at).toLocaleTimeString('de-DE', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </Typography>
                                </Paper>
                            </Box>
                        ))}
                        {sendMessage.isPending && (
                            <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
                                <Paper elevation={1} sx={{ p: 2, bgcolor: 'grey.100' }}>
                                    <CircularProgress size={20} />
                                </Paper>
                            </Box>
                        )}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </Box>

            {/* Error Display */}
            {sendMessage.isError && (
                <Alert severity="error" sx={{ mb: 1 }}>
                    {(sendMessage.error as Error)?.message || 'Fehler beim Senden der Nachricht'}
                </Alert>
            )}

            {/* Input Area */}
            <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                    fullWidth
                    multiline
                    maxRows={4}
                    placeholder="Nachricht eingeben... (Enter zum Senden, Shift+Enter für Zeilenumbruch)"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={sendMessage.isPending}
                    size="small"
                />
                <IconButton
                    color="primary"
                    onClick={handleSend}
                    disabled={!inputMessage.trim() || sendMessage.isPending}
                    sx={{ alignSelf: 'flex-end' }}
                >
                    {sendMessage.isPending ? <CircularProgress size={24} /> : <SendIcon />}
                </IconButton>
            </Box>
        </Box>
    );
}

