import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { prisma } from '../utils/prisma';

const router = express.Router();

router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  const tenantId = req.user!.tenant_id;
  const [available, missing] = await Promise.all([
    prisma.pantryItem.findMany({ where: { tenantId }, orderBy: { name: 'asc' } }),
    prisma.shoppingListItem.findMany({
      where: { checked: false, shoppingList: { tenantId } },
      orderBy: { name: 'asc' },
    }),
  ]);
  return res.json({ available, missing });
});

export default router;
