import { Router } from 'express';

import * as workersController from './workers.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/', workersController.listWorkers);
router.post('/', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), workersController.createWorker);
router.get('/:id', workersController.getWorker);
router.patch('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), workersController.updateWorker);
router.patch('/:id/status', authorizeRoles('SUPER_ADMIN', 'ADMIN'), workersController.changeStatus);
router.delete('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), workersController.deleteWorker);
router.patch('/:id/site', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), workersController.assignSite);

export default router;
