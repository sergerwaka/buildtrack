import { Router } from 'express';

import * as tasksController from './tasks.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/', tasksController.listTasks);
router.post('/', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), tasksController.createTask);
router.get('/:id', tasksController.getTask);
router.patch('/:id', tasksController.updateTask);
router.delete('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), tasksController.deleteTask);
router.post('/:id/assign', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), tasksController.assignWorker);
router.delete('/:id/assign/:workerId', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), tasksController.unassignWorker);

export default router;
