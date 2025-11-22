// Chat routes - Multi-thread chat system

import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { checkTenantAccess } from '../middleware/tenantAccess';
import { prisma } from '../utils/prisma';
import { getLLMService } from '../services/llm';
import { buildPlanningPrompt, buildChefkochPrompt, buildShoppingPrompt } from '../services/llm/prompts';
import { anonymizeProfiles } from '../utils/anonymization';
import {
  detectMealPlanInResponse,
  parseMealPlanFromLLMResponse,
  createWeekPlanFromLLM,
} from '../services/weekPlanService';

const router = express.Router();

// Get all chat threads for current user
router.get('/threads', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;

        const threads = await prisma.chatThread.findMany({
            where: {
                userId,
                isActive: true,
            },
            orderBy: {
                updatedAt: 'desc',
            },
            include: {
                _count: {
                    select: { messages: true },
                },
            },
        });

        const threadsWithCount = threads.map((thread) => ({
            id: thread.id,
            title: thread.title,
            description: thread.description,
            chat_type: thread.chatType,
            updated_at: thread.updatedAt,
            message_count: thread._count.messages,
        }));

        res.json(threadsWithCount);
    } catch (error) {
        console.error('Get threads error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden der Chats' } });
    }
});

// Create new chat thread
router.post('/threads', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;
        const tenantId = req.user!.tenant_id;
        const { title, description, chat_type, context_data } = req.body;

        if (!title || !chat_type) {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Titel und Chat-Typ sind erforderlich' },
            });
        }

    const validChatTypes = ['planning', 'chefkoch', 'shopping', 'custom'];
    if (!validChatTypes.includes(chat_type)) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Ungültiger Chat-Typ' },
      });
    }

        const thread = await prisma.chatThread.create({
            data: {
                tenantId,
                userId,
                title,
                description: description || null,
                chatType: chat_type,
                contextData: context_data || null,
                isActive: true,
            },
        });

        res.json({
            id: thread.id,
            title: thread.title,
            description: thread.description,
            chat_type: thread.chatType,
            created_at: thread.createdAt,
        });
    } catch (error) {
        console.error('Create thread error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Erstellen des Chats' } });
    }
});

// Get chat thread details
router.get('/threads/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;
        const threadId = req.params.id;

        const thread = await prisma.chatThread.findFirst({
            where: {
                id: threadId,
                userId, // Ensure user owns the thread
            },
        });

        if (!thread) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Chat nicht gefunden' } });
        }

        res.json({
            id: thread.id,
            title: thread.title,
            description: thread.description,
            chat_type: thread.chatType,
            created_at: thread.createdAt,
            updated_at: thread.updatedAt,
        });
    } catch (error) {
        console.error('Get thread error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden des Chats' } });
    }
});

// Update chat thread
router.patch('/threads/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;
        const threadId = req.params.id;
        const { title, description } = req.body;

        // Verify ownership
        const existingThread = await prisma.chatThread.findFirst({
            where: {
                id: threadId,
                userId,
            },
        });

        if (!existingThread) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Chat nicht gefunden' } });
        }

        const thread = await prisma.chatThread.update({
            where: { id: threadId },
            data: {
                ...(title && { title }),
                ...(description !== undefined && { description: description || null }),
            },
        });

        res.json({
            id: thread.id,
            title: thread.title,
            description: thread.description,
            updated_at: thread.updatedAt,
        });
    } catch (error) {
        console.error('Update thread error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Aktualisieren des Chats' } });
    }
});

// Delete chat thread
router.delete('/threads/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;
        const threadId = req.params.id;

        // Verify ownership
        const existingThread = await prisma.chatThread.findFirst({
            where: {
                id: threadId,
                userId,
            },
        });

        if (!existingThread) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Chat nicht gefunden' } });
        }

        await prisma.chatThread.delete({
            where: { id: threadId },
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Delete thread error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Löschen des Chats' } });
    }
});

// Get chat messages for a thread
router.get('/threads/:id/messages', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;
        const threadId = req.params.id;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = parseInt(req.query.offset as string) || 0;

        // Verify ownership
        const thread = await prisma.chatThread.findFirst({
            where: {
                id: threadId,
                userId,
            },
        });

        if (!thread) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Chat nicht gefunden' } });
        }

        const messages = await prisma.chatMessage.findMany({
            where: {
                chatThreadId: threadId,
            },
            orderBy: {
                createdAt: 'asc',
            },
            take: limit,
            skip: offset,
            select: {
                id: true,
                role: true,
                message: true,
                createdAt: true,
            },
        });

        res.json(messages);
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden der Nachrichten' } });
    }
});

// Get latest messages (for initial load)
router.get('/threads/:id/messages/latest', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;
        const threadId = req.params.id;

        // Verify ownership
        const thread = await prisma.chatThread.findFirst({
            where: {
                id: threadId,
                userId,
            },
        });

        if (!thread) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Chat nicht gefunden' } });
        }

        const messages = await prisma.chatMessage.findMany({
            where: {
                chatThreadId: threadId,
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 10,
            select: {
                id: true,
                role: true,
                message: true,
                createdAt: true,
            },
        });

        // Reverse to show oldest first
        res.json(messages.reverse());
    } catch (error) {
        console.error('Get latest messages error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden der Nachrichten' } });
    }
});

// Send message to chat thread
router.post('/threads/:id/messages', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;
        const tenantId = req.user!.tenant_id;
        const threadId = req.params.id;
        const { message } = req.body;

        if (!message || typeof message !== 'string' || message.trim().length === 0) {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Nachricht ist erforderlich' },
            });
        }

        // Verify ownership
        const thread = await prisma.chatThread.findFirst({
            where: {
                id: threadId,
                userId,
            },
        });

        if (!thread) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Chat nicht gefunden' } });
        }

        // Save user message
        const userMessage = await prisma.chatMessage.create({
            data: {
                chatThreadId: threadId,
                tenantId,
                userId,
                role: 'user',
                message: message.trim(),
            },
        });

    // Update thread updated_at
    await prisma.chatThread.update({
      where: { id: threadId },
      data: { updatedAt: new Date() },
    });

    // Get chat history
    const chatHistory = await prisma.chatMessage.findMany({
      where: {
        chatThreadId: threadId,
      },
      orderBy: {
        createdAt: 'asc',
      },
      select: {
        role: true,
        message: true,
      },
    });

    // Get tenant profiles for context
    const profiles = await prisma.userProfile.findMany({
      where: {
        user: {
          tenantId,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
            email: true,
            phoneNumber: true,
          },
        },
      },
    });

    const anonymizedProfiles = anonymizeProfiles(
      profiles.map((p) => ({
        user_id: p.userId,
        display_name: p.user.displayName,
        email: p.user.email,
        phone_number: p.user.phoneNumber,
        diet_type: p.dietType,
        allergies: p.allergies,
        health_restrictions: p.healthRestrictions,
        health_restrictions_description: p.healthRestrictionsDescription,
        dislikes: p.dislikes,
        goals: p.goals,
      }))
    );

    // Build prompt based on chat type
    const llmService = getLLMService();
    let promptMessages;

    if (thread.chatType === 'chefkoch') {
      promptMessages = buildChefkochPrompt(
        message.trim(),
        anonymizedProfiles,
        chatHistory.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.message }))
      );
    } else if (thread.chatType === 'shopping') {
      promptMessages = buildShoppingPrompt(
        message.trim(),
        anonymizedProfiles,
        chatHistory.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.message }))
      );
    } else {
      promptMessages = buildPlanningPrompt(
        message.trim(),
        anonymizedProfiles,
        chatHistory.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.message }))
      );
    }

    // Call LLM service with chat type for assistant selection
    let assistantResponse: string;
    try {
      const llmResponse = await llmService.chat(promptMessages, {
        temperature: 0.7,
        max_tokens: 1000,
        chat_type: thread.chatType, // Pass chat type to LLM service for assistant selection
      });
      assistantResponse = llmResponse.message;
    } catch (error) {
      console.error('LLM service error:', error);
      assistantResponse = 'Entschuldigung, es ist ein Fehler aufgetreten. Bitte versuche es später erneut.';
    }

    // Save assistant message
    const assistantMessage = await prisma.chatMessage.create({
      data: {
        chatThreadId: threadId,
        tenantId,
        userId,
        role: 'assistant',
        message: assistantResponse,
      },
    });

    // Check if this is a planning chat and the response contains a meal plan
    let weekPlanCreated = false;
    let weekPlanId: string | null = null;
    
    if (thread.chatType === 'planning' && detectMealPlanInResponse(assistantResponse)) {
      try {
        const mealPlan = parseMealPlanFromLLMResponse(assistantResponse);
        
        if (mealPlan) {
          // Calculate week start date (next Monday)
          const today = new Date();
          const dayOfWeek = today.getDay();
          const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
          const weekStartDate = new Date(today);
          weekStartDate.setDate(today.getDate() + daysUntilMonday);
          weekStartDate.setHours(0, 0, 0, 0);
          
          const result = await createWeekPlanFromLLM(tenantId, weekStartDate, mealPlan);
          weekPlanCreated = true;
          weekPlanId = result.weekPlanId;
          
          console.log(`✅ [Chat] Created week plan ${weekPlanId} from LLM response`);
        }
      } catch (error) {
        console.error('❌ [Chat] Error creating week plan from LLM response:', error);
        // Don't fail the request if meal plan creation fails
      }
    }

    res.json({
      user_message: {
        id: userMessage.id,
        role: userMessage.role,
        message: userMessage.message,
        created_at: userMessage.createdAt,
      },
      assistant_message: {
        id: assistantMessage.id,
        role: assistantMessage.role,
        message: assistantMessage.message,
        created_at: assistantMessage.createdAt,
      },
      week_plan_created: weekPlanCreated,
      week_plan_id: weekPlanId,
    });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Senden der Nachricht' } });
    }
});

export default router;

