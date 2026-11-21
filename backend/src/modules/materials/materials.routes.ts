import { Router } from 'express';

import * as materialsController from './materials.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/low-stock', materialsController.getLowStock);
router.get('/', materialsController.listMaterials);
router.post('/', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), materialsController.createMaterial);
router.get('/:id', materialsController.getMaterial);
router.patch('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), materialsController.updateMaterial);
router.delete('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), materialsController.deleteMaterial);
router.get('/:id/transactions', materialsController.listTransactions);
router.post('/:id/transactions', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), materialsController.recordTransaction);

export default router;
