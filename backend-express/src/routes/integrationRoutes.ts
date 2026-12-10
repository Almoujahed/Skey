import { Router } from 'express';
import { authenticateService, requireServiceScopes } from '../middleware/serviceAuth';

/**
 * Integration surface for external systems (Skey ERP).
 *
 * Phase 1 ships ONLY the authn/authz foundation plus this readiness probe.
 * Every route here is protected by the independent service-key stack and is
 * unavailable (503) while SERVICE_AUTH_ENABLED is not 'true'. No Store data
 * is read or written by this route.
 */
const router = Router();

router.get('/health', authenticateService, requireServiceScopes('integration:health'), (req: any, res) => {
  const service = req.service as { name: string; scopes: string[] };
  res.json({
    success: true,
    data: {
      serviceAuth: 'enabled',
      service: service.name,
      scopes: service.scopes,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
