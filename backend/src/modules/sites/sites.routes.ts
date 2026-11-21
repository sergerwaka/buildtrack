import { Router } from 'express';

import * as sitesController from './sites.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/', sitesController.listSites);
router.post('/', authorizeRoles('SUPER_ADMIN', 'ADMIN'), sitesController.createSite);
router.get('/:id', sitesController.getSite);
router.patch('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), sitesController.updateSite);
router.delete('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), sitesController.deleteSite);

// Manager assignments
router.get('/:id/assignments', authorizeRoles('SUPER_ADMIN', 'ADMIN', 'MANAGER'), sitesController.listAssignments);
router.post('/:id/assignments', authorizeRoles('SUPER_ADMIN', 'ADMIN'), sitesController.assignManager);
router.delete('/:id/assignments/:userId', authorizeRoles('SUPER_ADMIN', 'ADMIN'), sitesController.removeManager);

// Issues
router.get('/:id/issues', sitesController.listIssues);
router.post('/:id/issues', sitesController.reportIssue);
router.patch('/:id/issues/:issueId', sitesController.updateIssue);

export default router;
