import { Router } from 'express';

import * as equipmentController from './equipment.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/', equipmentController.listEquipment);
router.post('/', authorizeRoles('SUPER_ADMIN', 'ADMIN'), equipmentController.createEquipment);
router.get('/:id', equipmentController.getEquipment);
router.patch('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), equipmentController.updateEquipment);
router.delete('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), equipmentController.deleteEquipment);
router.post('/:id/assign', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), equipmentController.assignEquipment);
router.get('/:id/assignments', equipmentController.listAssignments);

export default router;
