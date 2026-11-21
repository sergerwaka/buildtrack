import { Router } from 'express';

import * as attendanceController from './attendance.controller';
import { authenticate } from '../../middleware/authenticate';

const router = Router();

router.use(authenticate);

router.post('/', attendanceController.record);
router.get('/', attendanceController.list);
router.get('/report', attendanceController.dailyReport);
router.get('/:id', attendanceController.get);
router.patch('/:id', attendanceController.update);

export default router;
