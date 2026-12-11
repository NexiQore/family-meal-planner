import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { prisma } from '../utils/prisma';

const router = express.Router();

router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  const list = await prisma.shoppingList.findFirst({
    where: { tenantId: req.user!.tenant_id },
    orderBy: { updatedAt: 'desc' },
    include: { items: { orderBy: [{ category: 'asc' }, { name: 'asc' }] } },
  });
  return res.json(list || { id: null, items: [] });
});

router.patch('/items/:id', authenticateToken, async (req: AuthRequest, res) => {
  const item = await prisma.shoppingListItem.findFirst({
    where: { id: req.params.id, shoppingList: { tenantId: req.user!.tenant_id } },
  });
  if (!item) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Einkaufspunkt nicht gefunden' } });

  const updated = await prisma.shoppingListItem.update({
    where: { id: item.id },
    data: {
      checked: !item.checked,
      checkedAt: item.checked ? null : new Date(),
      checkedByUserId: item.checked ? null : req.user!.user_id,
    },
  });
  return res.json(updated);
});

export default router;
