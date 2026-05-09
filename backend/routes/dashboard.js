const express = require('express');
const Project = require('../models/project');
const Task = require('../models/task');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find({ 'members.user': req.user._id }).select('_id');
    const projectIds = projects.map(project => project._id);

    const rows = await Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          overdue: {
            $sum: {
              $cond: [
                { $and: [{ $lt: ['$dueDate', new Date()] }, { $ne: ['$status', 'done'] }] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const stats = {
      totalTasks: 0,
      openTasks: 0,
      inProgressTasks: 0,
      doneTasks: 0,
      overdue: 0,
    };

    rows.forEach(row => {
      stats.totalTasks += row.count;
      if (row._id === 'open') stats.openTasks = row.count;
      if (row._id === 'in-progress') stats.inProgressTasks = row.count;
      if (row._id === 'done') stats.doneTasks = row.count;
      stats.overdue += row.overdue;
    });

    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
