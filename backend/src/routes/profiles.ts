// Profile routes

import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { checkTenantAccess } from '../middleware/tenantAccess';
import { validateDietType, validateAllergies, validateGoals } from '../constants/validation';
import { anonymizeProfiles } from '../utils/anonymization';
import { prisma } from '../utils/prisma';

const router = express.Router();

// Get current user's profile
router.get('/me', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;

        const profile = await prisma.userProfile.findUnique({
            where: { userId },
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

        if (!profile) {
            // Create default profile if doesn't exist
            const newProfile = await prisma.userProfile.create({
                data: {
                    userId,
                    dietType: 'omnivore',
                    allergies: [],
                    dislikes: [],
                    goals: [],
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

            return res.json({
                user_id: newProfile.userId,
                display_name: newProfile.user.displayName,
                diet_type: newProfile.dietType,
                allergies: newProfile.allergies,
                health_restrictions: newProfile.healthRestrictions,
                health_restrictions_description: newProfile.healthRestrictionsDescription,
                dislikes: newProfile.dislikes,
                goals: newProfile.goals,
            });
        }

        res.json({
            user_id: profile.userId,
            display_name: profile.user.displayName,
            diet_type: profile.dietType,
            allergies: profile.allergies,
            health_restrictions: profile.healthRestrictions,
            health_restrictions_description: profile.healthRestrictionsDescription,
            dislikes: profile.dislikes,
            goals: profile.goals,
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden des Profils' } });
    }
});

// Update current user's profile
router.patch('/me', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.user_id;
        const {
            diet_type,
            allergies,
            health_restrictions,
            health_restrictions_description,
            dislikes,
            goals,
        } = req.body;

        // Validate diet_type if provided
        if (diet_type && !validateDietType(diet_type)) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: `Ungültiger Ernährungstyp. Erlaubt: ${['omnivore', 'vegetarian', 'vegan', 'pescetarian'].join(', ')}`,
                },
            });
        }

        // Validate allergies if provided
        if (allergies !== undefined && !validateAllergies(allergies)) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Ungültige Allergien',
                },
            });
        }

        // Validate goals if provided
        if (goals !== undefined && !validateGoals(goals)) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Ungültige Ziele',
                },
            });
        }

        // Update or create profile
        const profile = await prisma.userProfile.upsert({
            where: { userId },
            update: {
                ...(diet_type && { dietType: diet_type }),
                ...(allergies !== undefined && { allergies }),
                ...(health_restrictions !== undefined && { healthRestrictions: health_restrictions }),
                ...(health_restrictions_description !== undefined && {
                    healthRestrictionsDescription: health_restrictions_description || null,
                }),
                ...(dislikes !== undefined && { dislikes }),
                ...(goals !== undefined && { goals }),
            },
            create: {
                userId,
                dietType: diet_type || 'omnivore',
                allergies: allergies || [],
                healthRestrictions: health_restrictions || false,
                healthRestrictionsDescription: health_restrictions_description || null,
                dislikes: dislikes || [],
                goals: goals || [],
            },
        });

        res.json({
            user_id: profile.userId,
            diet_type: profile.dietType,
            allergies: profile.allergies,
            health_restrictions: profile.healthRestrictions,
            health_restrictions_description: profile.healthRestrictionsDescription,
            dislikes: profile.dislikes,
            goals: profile.goals,
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Aktualisieren des Profils' } });
    }
});

// Get all profiles in tenant (anonymized for LLM)
router.get('/', authenticateToken, checkTenantAccess, async (req: AuthRequest, res) => {
    try {
        const tenantId = req.user!.tenant_id;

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

        // Anonymize profiles (remove display_name, email, phone_number)
        const anonymized = anonymizeProfiles(
            profiles.map(p => ({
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

        res.json(anonymized);
    } catch (error) {
        console.error('Get tenant profiles error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden der Profile' } });
    }
});

export default router;

