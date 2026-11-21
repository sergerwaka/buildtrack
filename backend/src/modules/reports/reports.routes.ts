import { Router } from 'express';

import * as reportsController from './reports.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'));

router.get('/dashboard', reportsController.dashboard);
router.get('/workers', reportsController.workers);
router.get('/projects', reportsController.projects);
router.get('/attendance', reportsController.attendance);
router.get('/payroll', reportsController.payroll);
router.get('/equipment', reportsController.equipment);
router.get('/materials', reportsController.materials);
router.get('/export', reportsController.exportReport);

export default router;
