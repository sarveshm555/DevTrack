import express from 'express';
import * as taskController from '../controllers/taskController.js';
import { validateTask, validateTaskUpdate, validateStatus } from '../middleware/validate.js';

const router = express.Router();

router.get('/', taskController.getTasks);
router.post('/', validateTask, taskController.createTask);
router.get('/:id', taskController.getTask);
router.put('/:id', validateTaskUpdate, taskController.updateTask);
router.patch('/:id/status', validateStatus, taskController.updateTaskStatus);
router.delete('/:id', taskController.deleteTask);

export default router;
