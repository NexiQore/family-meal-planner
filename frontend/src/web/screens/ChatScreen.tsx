// Chat Screen - Planning Chat

import { isDemoMode } from '../../shared/demoMode';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Paper,
    Typography,
    Box,
    Button,
    List,
    ListItem,
    ListItemText,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Alert,
    CircularProgress,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ChatIcon from '@mui/icons-material/Chat';
import { useChatThreads, useCreateChatThread, useDeleteChatThread } from '../../shared/hooks/useChat';
import ChatInterface from '../components/ChatInterface';

export default function ChatScreen() {
    const navigate = useNavigate();
    const { data: threads, isLoading } = useChatThreads();
    const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [newThreadTitle, setNewThreadTitle] = useState('');
    const [newThreadDescription, setNewThreadDescription] = useState('');
    const [newThreadType, setNewThreadType] = useState<'planning' | 'chefkoch' | 'shopping' | 'custom'>('planning');

    const createThread = useCreateChatThread();
    const deleteThread = useDeleteChatThread();

    const handleCreateThread = async () => {
        if (!newThreadTitle.trim()) return;

        try {
            const thread = await createThread.mutateAsync({
                title: newThreadTitle.trim(),
                description: newThreadDescription.trim() || undefined,
                chat_type: newThreadType,
            });
            setCreateDialogOpen(false);
            setNewThreadTitle('');
            setNewThreadDescription('');
            setSelectedThreadId(thread.id);
        } catch (error) {
            // Error handled by mutation
        }
    };

    const handleDeleteThread = async (threadId: string) => {
        if (!confirm('Möchtest du diesen Chat wirklich löschen?')) return;

        try {
            await deleteThread.mutateAsync(threadId);
            if (selectedThreadId === threadId) {
                setSelectedThreadId(null);
            }
        } catch (error) {
            // Error handled by mutation
        }
    };

  const chatTypeLabels = {
    planning: 'Planung',
    chefkoch: 'Chefkoch',
    shopping: 'Einkaufsliste',
    custom: 'Eigener Chat',
  };

    if (isLoading) {
        return (
            <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
                <CircularProgress />
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {!isDemoMode() && (<Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate('/dashboard')}
                        >
                            Zurück
                        </Button>)}
                        <Typography variant="h4" component="h1">
                            Planungs-Chat
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setCreateDialogOpen(true)}
                    >
                        Neuer Chat
                    </Button>
                </Box>

                {!selectedThreadId ? (
                    // Thread List View
                    <Box>
                        {threads && threads.length > 0 ? (
                            <List>
                                {threads.map((thread) => (
                                    <Paper
                                        key={thread.id}
                                        elevation={2}
                                        sx={{
                                            mb: 2,
                                            p: 2,
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: 4,
                                            },
                                        }}
                                        onClick={() => setSelectedThreadId(thread.id)}
                                    >
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="h6">{thread.title}</Typography>
                                                {thread.description && (
                                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                                        {thread.description}
                                                    </Typography>
                                                )}
                                                <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {chatTypeLabels[thread.chat_type as keyof typeof chatTypeLabels] || thread.chat_type}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {thread.message_count} Nachrichten
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {new Date(thread.updated_at).toLocaleDateString('de-DE')}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            <IconButton
                                                size="small"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteThread(thread.id);
                                                }}
                                                color="error"
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Box>
                                    </Paper>
                                ))}
                            </List>
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 8 }}>
                                <ChatIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                                <Typography variant="h6" color="text.secondary" gutterBottom>
                                    Noch keine Chats
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                    Erstelle einen neuen Chat, um mit der Planung zu beginnen
                                </Typography>
                                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateDialogOpen(true)}>
                                    Ersten Chat erstellen
                                </Button>
                            </Box>
                        )}
                    </Box>
                ) : (
                    // Chat View
                    <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            {!isDemoMode() && (<Button variant="outlined" onClick={() => setSelectedThreadId(null)}>
                                Zurück zur Liste
                            </Button>)}
                            <Typography variant="h6">
                                {threads?.find((t) => t.id === selectedThreadId)?.title || 'Chat'}
                            </Typography>
                        </Box>
                        <ChatInterface threadId={selectedThreadId} height="600px" />
                    </Box>
                )}
            </Paper>

            {/* Create Thread Dialog */}
            <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Neuen Chat erstellen</DialogTitle>
                <DialogContent>
                    {createThread.isError && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {(createThread.error as Error)?.message || 'Fehler beim Erstellen des Chats'}
                        </Alert>
                    )}
                    <TextField
                        fullWidth
                        label="Titel"
                        value={newThreadTitle}
                        onChange={(e) => setNewThreadTitle(e.target.value)}
                        margin="normal"
                        required
                        placeholder="z.B. Wochenplanung Januar"
                    />
                    <TextField
                        fullWidth
                        label="Beschreibung (optional)"
                        value={newThreadDescription}
                        onChange={(e) => setNewThreadDescription(e.target.value)}
                        margin="normal"
                        multiline
                        rows={2}
                    />
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Chat-Typ</InputLabel>
            <Select
              value={newThreadType}
              label="Chat-Typ"
              onChange={(e) => setNewThreadType(e.target.value as typeof newThreadType)}
            >
              <MenuItem value="planning">Planung</MenuItem>
              <MenuItem value="chefkoch">Chefkoch</MenuItem>
              <MenuItem value="shopping">Einkaufsliste</MenuItem>
              <MenuItem value="custom">Eigener Chat</MenuItem>
            </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCreateDialogOpen(false)}>Abbrechen</Button>
                    <Button
                        variant="contained"
                        onClick={handleCreateThread}
                        disabled={!newThreadTitle.trim() || createThread.isPending}
                        startIcon={createThread.isPending ? <CircularProgress size={20} /> : null}
                    >
                        Erstellen
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}

