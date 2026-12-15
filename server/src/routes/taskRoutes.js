import express from 'express';
import * as taskController from '../controllers/taskController.js';
import {
  validateObjectIdParam,
  validateStatus,
  validateTask,
  validateTaskQuery,
  validateTaskUpdate,
} from '../middleware/validate.js';

const router = express.Router();

router.get('/', validateTaskQuery, taskController.getTasks);
router.post('/', validateTask, taskController.createTask);
router.get('/:id', validateObjectIdParam, taskController.getTask);
router.put('/:id', validateObjectIdParam, validateTaskUpdate, taskController.updateTask);
router.patch('/:id/status', validateObjectIdParam, validateStatus, taskController.updateTaskStatus);
router.delete('/:id', validateObjectIdParam, taskController.deleteTask);

export default router;
