import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };

const sortTasksList = (tasks, sortBy = 'createdAt', order = 'desc') => {
  const direction = order === 'asc' ? 1 : -1;

  if (sortBy === 'priority') {
    return [...tasks].sort((a, b) => {
      const diff = (PRIORITY_RANK[a.priority] || 0) - (PRIORITY_RANK[b.priority] || 0);
      if (diff !== 0) return diff * direction;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  if (sortBy === 'deadline') {
    return [...tasks].sort((a, b) => {
      const aTime = a.deadline ? new Date(a.deadline).getTime() : null;
      const bTime = b.deadline ? new Date(b.deadline).getTime() : null;
      if (aTime === null && bTime === null) return new Date(b.createdAt) - new Date(a.createdAt);
      if (aTime === null) return 1;
      if (bTime === null) return -1;
      if (aTime !== bTime) return (aTime - bTime) * direction;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  return tasks;
};

export const getTasks = asyncHandler(async (req, res) => {
  const {
    project: projectId,
    status,
    priority,
    search,
    sortBy = 'createdAt',
    order = 'desc',
  } = req.query;

  const filter = {};
  if (projectId) filter.projectId = projectId;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) {
    const safeSearch = escapeRegex(search.trim());
    filter.$or = [
      { title: { $regex: safeSearch, $options: 'i' } },
      { description: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  if (sortBy === 'priority' || sortBy === 'deadline') {
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, data: sortTasksList(tasks, sortBy, order) });
  }

  const allowedMongoSort = ['createdAt', 'updatedAt', 'title'].includes(sortBy) ? sortBy : 'createdAt';
  const dir = order === 'asc' ? 1 : -1;
  const query = Task.find(filter).sort({ [allowedMongoSort]: dir });
  if (allowedMongoSort === 'title') {
    query.collation({ locale: 'en', strength: 2 });
  }

  const tasks = await query;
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

  const payload = {
    projectId,
    title,
    description,
    deadline: deadline || null,
  };
  if (status !== undefined) payload.status = status;
  if (priority !== undefined) payload.priority = priority;

  const task = await Task.create(payload);
  res.status(201).json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const { projectId, title, description, status, priority, deadline } = req.body;
  const updates = {};

  if (projectId !== undefined) {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError('Target project not found', 404);
    updates.projectId = projectId;
  }
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;
  if (priority !== undefined) updates.priority = priority;
  if (deadline !== undefined) updates.deadline = deadline || null;

  if (Object.keys(updates).length === 0) {
    throw new AppError('Provide at least one field to update', 400);
  }

  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, data: task });
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    { status },
    {
      new: true,
      runValidators: true,
    }
  );
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, data: { message: 'Task deleted' } });
});
