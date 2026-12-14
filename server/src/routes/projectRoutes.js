import express from 'express';
import * as projectController from '../controllers/projectController.js';
import { validateProject, validateProjectUpdate } from '../middleware/validate.js';

const router = express.Router();

router.get('/', projectController.getProjects);
router.post('/', validateProject, projectController.createProject);
router.get('/:id', projectController.getProject);
router.put('/:id', validateProjectUpdate, projectController.updateProject);
router.delete('/:id', projectController.deleteProject);

export default router;
