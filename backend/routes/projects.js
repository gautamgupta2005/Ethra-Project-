const express = require('express');
const Project = require('../models/project');
const User = require('../models/user');
const { authMiddleware } = require('../middleware/auth');
const { ensureProjectMember, ensureAdmin } = require('../middleware/roles');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find({ 'members.user': req.user._id })
      .populate('owner', 'name')
      .sort({ createdAt: -1 });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Project name is required' });

    const project = new Project({
      name,
      description: description || '',
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }],
    });

    await project.save();
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', ensureProjectMember, async (req, res, next) => {
  try {
    const project = await req.project.populate('members.user', 'name email');
    const members = project.members.map(member => ({
      id: member.user._id,
      name: member.user.name,
      email: member.user.email,
      role: member.role,
      joinedAt: member.joinedAt,
    }));
    res.json({ project, members });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/members', ensureProjectMember, ensureAdmin, async (req, res, next) => {
  try {
    const { email, role } = req.body;
    if (!email || !['admin', 'member'].includes(role)) {
      return res.status(400).json({ error: 'Member email and valid role are required' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const alreadyMember = req.project.members.some(member => member.user.toString() === user._id.toString());
    if (alreadyMember) {
      return res.status(400).json({ error: 'User is already a member' });
    }

    req.project.members.push({ user: user._id, role });
    await req.project.save();
    res.status(201).json({ member: { id: user._id, email: user.email, role } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
