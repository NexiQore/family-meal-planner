import express from 'express';
import { prisma } from '../utils/prisma';
import { generateToken } from '../utils/jwt';

const router = express.Router();
const scenarios = new Set(['basis', 'a', 'b', 'c', 'd']);
const loopbackAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

router.get('/login', async (req, res) => {
  const host = req.headers.host || '';
  if (!loopbackAddresses.has(req.socket.remoteAddress || '') || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route nicht gefunden' } });
  }

  const scenario = String(req.query.s || '');
  if (!scenarios.has(scenario)) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Unbekanntes Szenario' } });
  }

  const user = await prisma.user.findUnique({ where: { email: `demo-${scenario}@example.test` } });
  if (!user) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Demo-Daten fehlen' } });
  }

  const token = generateToken({ user_id: user.id, tenant_id: user.tenantId, role: user.role });
  return res.json({ token, user_id: user.id, tenant_id: user.tenantId });
});

export default router;
