const Task = require('../models/task');
const ActivityLog = require('../models/activitylog'); // Match your exact filename casing in src/models/

// @desc    Get daily activity totals (minutes & count per day)
// @route   GET /api/analytics/daily
// @access  Private
const getDailyTotals = async (req, res, next) => {
  try {
    const dailyStats = await ActivityLog.aggregate([
      {
        $match: {
          user: req.user._id,
          endTime: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$startTime' },
          },
          totalMinutes: { $sum: { $ifNull: ['$duration', 0] } },
          activityCount: { $sum: 1 },
        },
      },
      {
        $sort: { _id: -1 },
      },
      {
        $project: {
          _id: 0,
          date: '$_id',
          totalMinutes: 1,
          totalHours: { $round: [{ $divide: ['$totalMinutes', 60] }, 2] },
          activityCount: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: dailyStats.length,
      data: dailyStats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get total time grouped by category
// @route   GET /api/analytics/categories
// @access  Private
const getCategoryTotals = async (req, res, next) => {
  try {
    const categoryStats = await ActivityLog.aggregate([
      {
        $match: {
          user: req.user._id,
          endTime: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: '$category',
          totalMinutes: { $sum: { $ifNull: ['$duration', 0] } },
          activityCount: { $sum: 1 },
        },
      },
      {
        $sort: { totalMinutes: -1 },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          totalMinutes: 1,
          totalHours: { $round: [{ $divide: ['$totalMinutes', 60] }, 2] },
          activityCount: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: categoryStats.length,
      data: categoryStats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get distraction / break time vs focused time
// @route   GET /api/analytics/distractions
// @access  Private
const getDistractionStats = async (req, res, next) => {
  try {
    const stats = await ActivityLog.aggregate([
      {
        $match: {
          user: req.user._id,
          endTime: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: null,
          totalTrackedMinutes: { $sum: { $ifNull: ['$duration', 0] } },
          distractionMinutes: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ['$activityType', 'break'] },
                    { $eq: [{ $toLower: '$category' }, 'distraction'] },
                  ],
                },
                { $ifNull: ['$duration', 0] },
                0,
              ],
            },
          },
          distractionCount: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ['$activityType', 'break'] },
                    { $eq: [{ $toLower: '$category' }, 'distraction'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalTrackedMinutes: 1,
          distractionMinutes: 1,
          focusedMinutes: {
            $subtract: ['$totalTrackedMinutes', '$distractionMinutes'],
          },
          distractionCount: 1,
          distractionPercentage: {
            $cond: [
              { $eq: ['$totalTrackedMinutes', 0] },
              0,
              {
                $round: [
                  {
                    $multiply: [
                      { $divide: ['$distractionMinutes', '$totalTrackedMinutes'] },
                      100,
                    ],
                  },
                  1,
                ],
              },
            ],
          },
        },
      },
    ]);

    const result = stats[0] || {
      totalTrackedMinutes: 0,
      distractionMinutes: 0,
      focusedMinutes: 0,
      distractionCount: 0,
      distractionPercentage: 0,
    };

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Compare planned task durations vs actual tracked durations & task completion stats
// @route   GET /api/analytics/planned-vs-actual
// @access  Private
const getPlannedVsActual = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate) {
      const start = new Date(`${startDate}T00:00:00.000Z`);
      if (isNaN(start.getTime())) {
        res.status(400);
        throw new Error('Invalid startDate format. Use YYYY-MM-DD');
      }
      dateFilter.$gte = start;
    }

    if (endDate) {
      const end = new Date(`${endDate}T23:59:59.999Z`);
      if (isNaN(end.getTime())) {
        res.status(400);
        throw new Error('Invalid endDate format. Use YYYY-MM-DD');
      }
      dateFilter.$lte = end;
    }

    if (startDate && endDate && dateFilter.$gte > dateFilter.$lte) {
      res.status(400);
      throw new Error('startDate cannot be after endDate');
    }

    const taskQuery = { user: userId };
    if (Object.keys(dateFilter).length > 0) {
      taskQuery.$or = [
        { plannedStart: dateFilter },
        { plannedStart: { $exists: false }, createdAt: dateFilter },
      ];
    }
    const tasks = await Task.find(taskQuery).lean();

    const activityMatch = {
      user: userId,
      endTime: { $exists: true, $ne: null },
    };
    if (Object.keys(dateFilter).length > 0) {
      activityMatch.startTime = dateFilter;
    }

    const actualByTask = await ActivityLog.aggregate([
      { $match: activityMatch },
      {
        $group: {
          _id: '$task',
          actualMinutes: { $sum: { $ifNull: ['$duration', 0] } },
          sessionCount: { $sum: 1 },
        },
      },
    ]);

    const actualMap = {};
    let unplannedMinutes = 0;
    let unplannedSessionCount = 0;

    actualByTask.forEach((entry) => {
      if (entry._id) {
        actualMap[entry._id.toString()] = {
          actualMinutes: entry.actualMinutes,
          sessionCount: entry.sessionCount,
        };
      } else {
        unplannedMinutes = entry.actualMinutes;
        unplannedSessionCount = entry.sessionCount;
      }
    });

    let totalPlannedMinutes = 0;
    let totalTaskActualMinutes = 0;
    let completedTasks = 0;
    let incompleteTasks = 0;

    const taskComparisons = tasks.map((task) => {
      if (task.status === 'completed') {
        completedTasks += 1;
      } else {
        incompleteTasks += 1;
      }

      let plannedMinutes = 0;
      if (task.plannedStart && task.plannedEnd) {
        const diffMs = new Date(task.plannedEnd) - new Date(task.plannedStart);
        plannedMinutes = Math.max(0, Math.round(diffMs / (1000 * 60)));
      }

      const tracked = actualMap[task._id.toString()] || {
        actualMinutes: 0,
        sessionCount: 0,
      };

      totalPlannedMinutes += plannedMinutes;
      totalTaskActualMinutes += tracked.actualMinutes;

      const varianceMinutes = tracked.actualMinutes - plannedMinutes;

      return {
        taskId: task._id,
        title: task.title,
        category: task.category,
        status: task.status,
        plannedMinutes,
        actualMinutes: tracked.actualMinutes,
        varianceMinutes,
        sessionCount: tracked.sessionCount,
      };
    });

    const totalTasks = tasks.length;
    const completionRate =
      totalTasks > 0 ? Number(((completedTasks / totalTasks) * 100).toFixed(1)) : 0;

    res.status(200).json({
      success: true,
      summary: {
        totalTasks,
        completedTasks,
        incompleteTasks,
        completionRatePercentage: completionRate,
        totalPlannedMinutes,
        totalTaskActualMinutes,
        unplannedActivityMinutes: unplannedMinutes,
        unplannedSessionCount,
        grandTotalActualMinutes: totalTaskActualMinutes + unplannedMinutes,
        overallVarianceMinutes: totalTaskActualMinutes - totalPlannedMinutes,
      },
      tasks: taskComparisons,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDailyTotals,
  getCategoryTotals,
  getDistractionStats,
  getPlannedVsActual,
};
