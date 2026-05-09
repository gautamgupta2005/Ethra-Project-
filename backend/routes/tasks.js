const express = require('express');
const Task = require('../models/task');
const Project = require('../models/project');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/projects/:projectId/tasks', async (req, res, next) => {
  try {
    const { title, description, assigneeId, dueDate } = req.body;
    const projectId = req.params.projectId;
    if (!title) return res.status(400).json({ error: 'Task title is required' });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const membership = project.members.find(member => member.user.toString() === req.user._id.toString());
    if (!membership) return res.status(403).json({ error: 'Access denied' });

    const task = new Task({
      project: projectId,
      title,
      description: description || '',
      assignee: assigneeId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
    });

    await task.save();
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const { title, description, assigneeId, status, dueDate } = req.body;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const project = await Project.findById(task.project);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const membership = project.members.find(member => member.user.toString() === req.user._id.toString());
    if (!membership) return res.status(403).json({ error: 'Access denied' });
    if (membership.role !== 'admin' && (!task.assignee || task.assignee.toString() !== req.user._id.toString())) {
      return res.status(403).json({ error: 'Only admins or the assigned user can update tasks' });
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (assigneeId !== undefined) task.assignee = assigneeId || null;
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
    task.updatedAt = new Date();

    await task.save();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.get('/projects/:projectId/tasks', async (req, res, next) => {
  try {
    const projectId = req.params.projectId;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const membership = project.members.find(member => member.user.toString() === req.user._id.toString());
    if (!membership) return res.status(403).json({ error: 'Access denied' });

    const tasks = await Task.find({ project: projectId })
      .populate('assignee', 'name')
      .sort({ dueDate: 1, createdAt: -1 });

    res.json({ tasks });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const project = await Project.findById(task.project);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const membership = project.members.find(member => member.user.toString() === req.user._id.toString());
    if (!membership) return res.status(403).json({ error: 'Access denied' });

    res.json({ task });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
