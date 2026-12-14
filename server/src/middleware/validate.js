import { body, validationResult } from 'express-validator';
import { sendError } from './asyncHandler.js';

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400);
  }
  next();
};

export const validateProject = [
  body('name').trim().notEmpty().withMessage('Project name is required').isLength({ max: 100 }).withMessage('Project name must be 100 chars or less'),
  body('description').optional().isString().trim().isLength({ max: 1000 }).withMessage('Description too long'),
  validate
];

export const validateProjectUpdate = [
  body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty').isLength({ max: 100 }),
  body('description').optional().isString().trim().isLength({ max: 1000 }),
  validate
];

export const validateTask = [
  body('projectId').notEmpty().withMessage('Project ID is required'),
  body('title').trim().notEmpty().withMessage('Task title is required').isLength({ max: 200 }),
  body('description').optional().isString().trim(),
  body('status').optional().isIn(['todo', 'in_progress', 'completed']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('deadline').optional({ checkFalsy: true }).isISO8601().withMessage('Deadline must be a valid date'),
  validate
];

export const validateTaskUpdate = [
  body('title').optional().trim().notEmpty().withMessage('Task title cannot be empty'),
  body('description').optional().isString().trim(),
  body('status').optional().isIn(['todo', 'in_progress', 'completed']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('deadline').optional({ checkFalsy: true }).isISO8601(),
  validate
];

export const validateStatus = [
  body('status').notEmpty().withMessage('Status is required').isIn(['todo', 'in_progress', 'completed']).withMessage('Invalid status value'),
  validate
];
