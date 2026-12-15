import express from 'express';
import * as projectController from '../controllers/projectController.js';
import {
  validateObjectIdParam,
  validateProject,
  validateProjectQuery,
  validateProjectUpdate,
} from '../middleware/validate.js';

const router = express.Router();

router.get('/stats', projectController.getDashboardStats);
router.get('/', validateProjectQuery, projectController.getProjects);
router.post('/', validateProject, projectController.createProject);
router.get('/:id', validateObjectIdParam, projectController.getProject);
router.put('/:id', validateObjectIdParam, validateProjectUpdate, projectController.updateProject);
router.delete('/:id', validateObjectIdParam, projectController.deleteProject);

export default router;
