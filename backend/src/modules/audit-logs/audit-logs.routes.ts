import { Router } from 'express';

import * as auditLogsController from './audit-logs.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles('SUPER_ADMIN', 'ADMIN'));

router.get('/', auditLogsController.listAuditLogs);
router.get('/:id', auditLogsController.getAuditLog);

export default router;
