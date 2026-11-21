import { Router } from 'express';

import * as projectsController from './projects.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorizeRoles } from '../../middleware/authorize';
import { uploadSingle } from '../../config/multer';

const router = Router();

router.use(authenticate);

router.get('/', projectsController.listProjects);
router.post('/', authorizeRoles('SUPER_ADMIN', 'ADMIN'), projectsController.createProject);
router.get('/:id', projectsController.getProject);
router.patch('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), projectsController.updateProject);
router.delete('/:id', authorizeRoles('SUPER_ADMIN', 'ADMIN'), projectsController.deleteProject);
router.patch('/:id/manager', authorizeRoles('SUPER_ADMIN', 'ADMIN'), projectsController.assignManager);
router.post('/:id/documents', uploadSingle, projectsController.uploadDocument);

export default router;
