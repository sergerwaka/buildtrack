import { Router } from 'express';

import * as paymentsController from './payments.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/summary', paymentsController.getSummary);
router.get('/', paymentsController.listPayments);
router.post('/', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), paymentsController.createPayment);
router.get('/:id', paymentsController.getPayment);
router.patch('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), paymentsController.updatePayment);

export default router;
