import { Router } from 'express';

import * as rolesController from './roles.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles, authorizePermissions } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

// Roles
router.get('/roles', authorizeRoles('SUPER_ADMIN', 'ADMIN'), rolesController.listRoles);
router.get('/roles/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), rolesController.getRole);

// Permissions catalogue
router.get('/permissions', authorizeRoles('SUPER_ADMIN', 'ADMIN'), rolesController.listPermissions);

// Per-user permission grants
router.get('/users/:userId/permissions', authorizeRoles('SUPER_ADMIN', 'ADMIN'), rolesController.getUserPermissions);
router.post('/users/:userId/permissions', authorizeRoles('SUPER_ADMIN'), rolesController.grantPermission);
router.delete('/users/:userId/permissions', authorizeRoles('SUPER_ADMIN'), rolesController.revokePermission);

export default router;
