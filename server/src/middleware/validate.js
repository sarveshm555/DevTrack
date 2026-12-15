import { body, param, query, validationResult } from 'express-validator';
import { sendError } from './asyncHandler.js';

const PROJECT_STATUSES = ['active', 'on_hold', 'completed'];
const TASK_STATUSES = ['todo', 'in_progress', 'completed'];
const TASK_PRIORITIES = ['low', 'medium', 'high'];
const TASK_SORT_FIELDS = ['createdAt', 'updatedAt', 'deadline', 'priority', 'title'];
const SORT_ORDERS = ['asc', 'desc'];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, errors.array()[0].msg, 400);
  }
  next();
};

const isNonEmptyDeadline = (value) => value !== undefined && value !== null && value !== '';

export const validateObjectIdParam = [
  param('id')
    .isString()
    .withMessage('Invalid ID format')
    .isMongoId()
    .withMessage('Invalid ID format'),
  validate,
];

export const validateProjectQuery = [
  query('status')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Project status filter must be a string')
    .isIn(PROJECT_STATUSES)
    .withMessage('Invalid project status filter'),
  query('search')
    .optional()
    .isString()
    .withMessage('Search query must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query too long'),
  validate,
];

export const validateProject = [
  body('name')
    .isString()
    .withMessage('Project name is required')
    .trim()
    .notEmpty()
    .withMessage('Project name is required')
    .isLength({ max: 100 })
    .withMessage('Project name must be 100 characters or less'),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be 1000 characters or less'),
  body('status')
    .optional()
    .isString()
    .withMessage('Project status must be a string')
    .isIn(PROJECT_STATUSES)
    .withMessage('Invalid project status'),
  validate,
];

export const validateProjectUpdate = [
  body('name')
    .optional()
    .isString()
    .withMessage('Project name must be a string')
    .trim()
    .notEmpty()
    .withMessage('Project name cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Project name must be 100 characters or less'),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be 1000 characters or less'),
  body('status')
    .optional()
    .isString()
    .withMessage('Project status must be a string')
    .isIn(PROJECT_STATUSES)
    .withMessage('Invalid project status'),
  validate,
];

export const validateTaskQuery = [
  query('project')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Project filter must be a string')
    .isMongoId()
    .withMessage('Invalid project ID filter'),
  query('status')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Status filter must be a string')
    .isIn(TASK_STATUSES)
    .withMessage('Invalid status filter'),
  query('priority')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Priority filter must be a string')
    .isIn(TASK_PRIORITIES)
    .withMessage('Invalid priority filter'),
  query('search')
    .optional()
    .isString()
    .withMessage('Search query must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query too long'),
  query('sortBy')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Sort field must be a string')
    .isIn(TASK_SORT_FIELDS)
    .withMessage('Invalid sort field'),
  query('order')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Sort order must be a string')
    .isIn(SORT_ORDERS)
    .withMessage('Invalid sort order'),
  validate,
];

export const validateTask = [
  body('projectId')
    .notEmpty()
    .withMessage('Project ID is required')
    .isString()
    .withMessage('Valid project ID is required')
    .isMongoId()
    .withMessage('Valid project ID is required'),
  body('title')
    .isString()
    .withMessage('Task title is required')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 200 })
    .withMessage('Task title must be 200 characters or less'),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description must be 2000 characters or less'),
  body('status')
    .optional()
    .isString()
    .withMessage('Status must be a string')
    .isIn(TASK_STATUSES)
    .withMessage('Invalid status'),
  body('priority')
    .optional()
    .isString()
    .withMessage('Priority must be a string')
    .isIn(TASK_PRIORITIES)
    .withMessage('Invalid priority'),
  body('deadline')
    .if(isNonEmptyDeadline)
    .isString()
    .withMessage('Deadline must be a valid date')
    .isISO8601({ strict: true })
    .withMessage('Deadline must be a valid date'),
  validate,
];

export const validateTaskUpdate = [
  body('projectId')
    .optional()
    .isString()
    .withMessage('Valid project ID is required')
    .isMongoId()
    .withMessage('Valid project ID is required'),
  body('title')
    .optional()
    .isString()
    .withMessage('Task title must be a string')
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Task title must be 200 characters or less'),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description must be 2000 characters or less'),
  body('status')
    .optional()
    .isString()
    .withMessage('Status must be a string')
    .isIn(TASK_STATUSES)
    .withMessage('Invalid status'),
  body('priority')
    .optional()
    .isString()
    .withMessage('Priority must be a string')
    .isIn(TASK_PRIORITIES)
    .withMessage('Invalid priority'),
  body('deadline')
    .if(isNonEmptyDeadline)
    .isString()
    .withMessage('Deadline must be a valid date')
    .isISO8601({ strict: true })
    .withMessage('Deadline must be a valid date'),
  validate,
];

export const validateStatus = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isString()
    .withMessage('Status must be a string')
    .isIn(TASK_STATUSES)
    .withMessage('Invalid status value'),
  validate,
];
