import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const EMPTY_TASK_STATS = {
  total: 0,
  todo: 0,
  inProgress: 0,
  completed: 0,
  progress: 0,
};

const formatStats = (row) => {
  if (!row) return { ...EMPTY_TASK_STATS };
  const total = row.total || 0;
  const completed = row.completed || 0;
  return {
    total,
    todo: row.todo || 0,
    inProgress: row.inProgress || 0,
    completed,
    progress: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
};

const aggregateProjectStats = async (projectIds) => {
  const matchStage = projectIds ? [{ $match: { projectId: { $in: projectIds } } }] : [];
  const rows = await Task.aggregate([
    ...matchStage,
    {
      $group: {
        _id: '$projectId',
        total: { $sum: 1 },
        todo: { $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
      },
    },
  ]);

  const map = new Map();
  for (const row of rows) {
    map.set(String(row._id), formatStats(row));
  }
  return map;
};

export const getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfTodayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const [projectGroups, taskGroups] = await Promise.all([
    Project.aggregate([
      {
        $group: {
          _id: null,
          totalProjects: { $sum: 1 },
          activeProjects: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          onHoldProjects: { $sum: { $cond: [{ $eq: ['$status', 'on_hold'] }, 1, 0] } },
          completedProjects: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        },
      },
    ]),
    Task.aggregate([
      {
        $group: {
          _id: null,
          totalTasks: { $sum: 1 },
          todoTasks: { $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] } },
          inProgressTasks: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
          completedTasks: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          overdueTasks: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$status', 'completed'] },
                    { $ne: ['$deadline', null] },
                    { $lt: ['$deadline', startOfTodayUtc] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  const p = projectGroups[0] || {};
  const t = taskGroups[0] || {};
  const totalTasks = t.totalTasks || 0;
  const todoTasks = t.todoTasks || 0;
  const inProgressTasks = t.inProgressTasks || 0;
  const completedTasks = t.completedTasks || 0;

  res.json({
    success: true,
    data: {
      totalProjects: p.totalProjects || 0,
      activeProjects: p.activeProjects || 0,
      onHoldProjects: p.onHoldProjects || 0,
      completedProjects: p.completedProjects || 0,
      totalTasks,
      todoTasks,
      inProgressTasks,
      completedTasks,
      pendingTasks: todoTasks + inProgressTasks,
      overdueTasks: t.overdueTasks || 0,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    },
  });
});

export const getProjects = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const safeSearch = escapeRegex(search.trim());
    filter.$or = [
      { name: { $regex: safeSearch, $options: 'i' } },
      { description: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const projects = await Project.find(filter).sort({ createdAt: -1 });
  const statsMap = await aggregateProjectStats(projects.map((p) => p._id));

  const enriched = projects.map((project) => ({
    ...project.toObject(),
    taskStats: statsMap.get(String(project._id)) || { ...EMPTY_TASK_STATS },
  }));

  res.json({ success: true, data: enriched });
});

export const getProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);
  if (!project) throw new AppError('Project not found', 404);

  const [tasks, statsMap] = await Promise.all([
    Task.find({ projectId: id }).sort({ createdAt: -1 }),
    aggregateProjectStats([project._id]),
  ]);

  res.json({
    success: true,
    data: {
      ...project.toObject(),
      taskStats: statsMap.get(String(project._id)) || { ...EMPTY_TASK_STATS },
      tasks,
    },
  });
});

export const createProject = asyncHandler(async (req, res) => {
  const { name, description, status } = req.body;
  const payload = { name, description };
  if (status !== undefined) payload.status = status;

  const project = await Project.create(payload);
  res.status(201).json({
    success: true,
    data: {
      ...project.toObject(),
      taskStats: { ...EMPTY_TASK_STATS },
    },
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const { name, description, status } = req.body;
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;

  if (Object.keys(updates).length === 0) {
    throw new AppError('Provide at least one field to update', 400);
  }

  const project = await Project.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!project) throw new AppError('Project not found', 404);

  const statsMap = await aggregateProjectStats([project._id]);
  res.json({
    success: true,
    data: {
      ...project.toObject(),
      taskStats: statsMap.get(String(project._id)) || { ...EMPTY_TASK_STATS },
    },
  });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);
  if (!project) throw new AppError('Project not found', 404);
  await Task.deleteMany({ projectId: id });
  await Project.findByIdAndDelete(id);
  res.json({ success: true, data: { message: 'Project deleted' } });
});
