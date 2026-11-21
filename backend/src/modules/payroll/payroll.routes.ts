import { Router } from 'express';

import * as payrollController from './payroll.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('SUPER_ADMIN', 'ADMIN'), payrollController.listPayrolls);
router.post('/', authorizeRoles('SUPER_ADMIN', 'ADMIN'), payrollController.createPayroll);
router.post('/generate', authorizeRoles('SUPER_ADMIN', 'ADMIN'), payrollController.generatePayroll);
router.get('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), payrollController.getPayroll);
router.patch('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), payrollController.updatePayroll);
router.get('/:id/report', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), payrollController.getPayrollReport);

export default router;
