import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import AppError from '../utils/AppError.js';

export const getTasks = asyncHandler(async (req, res) => {
  const { project: projectId, status, priority, search } = req.query;
  const filter = {};
  if (projectId) filter.projectId = projectId;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: search, $options: 'i' };
  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: tasks });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, data: task });
});

export const createTask = asyncHandler(async (req, res) => {
  const { projectId, title, description, status, priority, deadline } = req.body;
  const project = await Project.findById(projectId);
  if (!project) throw new AppError('Project not found', 404);
  const task = await Task.create({ projectId, title, description, status, priority, deadline });
  res.status(201).json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, data: task });
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const task = await Task.findByIdAndUpdate(req.params.id, { status }, {
    new: true,
    runValidators: true,
  });
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, data: { message: 'Task deleted' } });
});
