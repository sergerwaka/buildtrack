import { Router } from 'express';

import * as usersController from './users.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('SUPER_ADMIN', 'ADMIN'), usersController.listUsers);
router.post('/', authorizeRoles('SUPER_ADMIN', 'ADMIN'), usersController.createUser);
router.get('/:id', usersController.getUser);
router.patch('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), usersController.updateUser);
router.patch('/:id/role', authorizeRoles('SUPER_ADMIN', 'ADMIN'), usersController.changeRole);
router.patch('/:id/status', authorizeRoles('SUPER_ADMIN', 'ADMIN'), usersController.changeStatus);
router.delete('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), usersController.deleteUser);

export default router;
