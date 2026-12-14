import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { sendError, asyncHandler } from '../middleware/asyncHandler.js';
import AppError from '../utils/AppError.js';

export const getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find().sort({ createdAt: -1 });
  res.json({ success: true, data: projects });
});

export const getProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);
  if (!project) throw new AppError('Project not found', 404);
  const tasks = await Task.find({ projectId: id });
  res.json({ success: true, data: { ...project.toObject(), tasks } });
});

export const createProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const project = await Project.create({ name, description });
  res.status(201).json({ success: true, data: project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!project) throw new AppError('Project not found', 404);
  res.json({ success: true, data: project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);
  if (!project) throw new AppError('Project not found', 404);
  await Task.deleteMany({ projectId: id });
  await Project.findByIdAndDelete(id);
  res.json({ success: true, data: { message: 'Project deleted' } });
});
