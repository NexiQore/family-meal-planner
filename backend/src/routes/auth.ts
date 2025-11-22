// Authentication routes

import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { validateEmail, normalizeEmail } from '../utils/emailValidation';
import { hashPassword, comparePassword, validatePasswordStrength } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { prisma } from '../utils/prisma';

const router = express.Router();

// Register with email/password
router.post('/register', async (req, res) => {
  try {
    const { email, password, display_name, tenant_name } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'E-Mail und Passwort sind erforderlich' } });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Ungültige E-Mail-Adresse' } });
    }

    if (!validatePasswordStrength(password)) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Passwort muss mindestens 8 Zeichen lang sein' } });
    }

    const normalizedEmail = normalizeEmail(email);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(400).json({ error: { code: 'USER_EXISTS', message: 'Benutzer existiert bereits' } });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create tenant if name provided
    let tenant;
    if (tenant_name) {
      tenant = await prisma.tenant.create({
        data: { name: tenant_name },
      });
    } else {
      // Create default tenant
      tenant = await prisma.tenant.create({
        data: { name: 'Meine Familie' },
      });
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        displayName: display_name || null,
        tenantId: tenant.id,
        role: 'admin', // First user is admin
        authMethod: 'email',
      },
    });

    // Generate token
    const token = generateToken({
      user_id: user.id,
      tenant_id: user.tenantId,
      role: user.role,
    });

    res.json({
      token,
      user_id: user.id,
      tenant_id: user.tenantId,
      is_new_user: true,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler bei der Registrierung' } });
  }
});

// Login with email/password
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'E-Mail und Passwort sind erforderlich' } });
    }

    const normalizedEmail = normalizeEmail(email);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Ungültige Anmeldedaten' } });
    }

    // Compare password
    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Ungültige Anmeldedaten' } });
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate token
    const token = generateToken({
      user_id: user.id,
      tenant_id: user.tenantId,
      role: user.role,
    });

    res.json({
      token,
      user_id: user.id,
      tenant_id: user.tenantId,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler bei der Anmeldung' } });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.user_id },
      select: {
        id: true,
        email: true,
        phoneNumber: true,
        displayName: true,
        tenantId: true,
        role: true,
        authMethod: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: { code: 'USER_NOT_FOUND', message: 'Benutzer nicht gefunden' } });
    }

    // Mask sensitive data
    const response: any = {
      user_id: user.id,
      display_name: user.displayName,
      tenant_id: user.tenantId,
      role: user.role,
      auth_method: user.authMethod,
    };

    if (user.email) {
      response.email = user.email;
    }
    if (user.phoneNumber) {
      // Mask phone number
      response.phone_number = user.phoneNumber.replace(/(\+\d{2})(\d+)(\d{4})/, '$1****$3');
    }

    res.json(response);
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden des Benutzers' } });
  }
});

export default router;

