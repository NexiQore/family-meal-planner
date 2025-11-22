// Tenant access middleware

import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

declare module 'express' {
  interface Request {
    tenant_id?: string;
  }
}

export function checkTenantAccess(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: { code: 'NO_TOKEN', message: 'Token fehlt' } });
  }

  const userTenantId = req.user.tenant_id;
  const requestedTenantId = req.params.tenant_id || req.query.tenant_id || req.body.tenant_id;

  if (requestedTenantId && requestedTenantId !== userTenantId) {
    return res.status(403).json({ error: { code: 'TENANT_ACCESS_DENIED', message: 'Zugriff verweigert' } });
  }

  // Set tenant_id from user token
  req.tenant_id = userTenantId;
  next();
}

