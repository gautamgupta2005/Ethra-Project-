const Project = require('../models/project');

async function ensureProjectMember(req, res, next) {
  const projectId = req.params.projectId || req.params.id;
  if (!projectId) return res.status(400).json({ error: 'Project ID is required' });

  const project = await Project.findById(projectId).populate('owner', 'name email');
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const membership = project.members.find(member => member.user.toString() === req.user.id.toString());
  if (!membership) return res.status(403).json({ error: 'Access denied' });

  req.project = project;
  req.projectRole = membership.role;
  next();
}

function ensureAdmin(req, res, next) {
  if (req.projectRole === 'admin' || req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ error: 'Admin access required' });
}

module.exports = { ensureProjectMember, ensureAdmin };
