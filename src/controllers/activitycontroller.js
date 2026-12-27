const ActivityLog = require('../models/activitylog'); // Check exact filename casing in src/models/
const Task = require('../models/task');

// @desc    Manually log a completed activity
// @route   POST /api/activities
// @access  Private
const logManualActivity = async (req, res, next) => {
  try {
    const {
      task,
      title,
      category,
      activityType,
      startTime,
      endTime,
      notes,
    } = req.body;

    // Manual logs must have both startTime and endTime
    if (!startTime || !endTime) {
      res.status(400);
      throw new Error('Manual activity logs require both startTime and endTime');
    }

    // If linked to a task, verify the task exists and belongs to this user
    if (task) {
      const existingTask = await Task.findById(task);
      if (!existingTask) {
        res.status(404);
        throw new Error('Associated task not found');
      }
      if (existingTask.user.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('Not authorized to link an activity to this task');
      }
    }

    const activity = await ActivityLog.create({
      user: req.user._id,
      task: task || undefined,
      title,
      category,
      activityType,
      startTime,
      endTime,
      notes,
    });

    res.status(201).json({
      success: true,
      data: activity,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      res.status(400);
    }
    next(error);
  }
};

// @desc    Start a live activity timer
// @route   POST /api/activities/start
// @access  Private
const startTimer = async (req, res, next) => {
  try {
    // RULE 1: Prevent duplicate active timers for the same user
    // An active timer is an ActivityLog with no endTime yet
    const activeTimer = await ActivityLog.findOne({
      user: req.user._id,
      endTime: { $exists: false },
    });

    if (activeTimer) {
      res.status(400);
      throw new Error(
        `You already have an active timer running: "${activeTimer.title}". Stop it before starting a new one.`
      );
    }

    const { task, title, category, activityType, notes } = req.body;

    // If linked to a task, verify task ownership
    if (task) {
      const existingTask = await Task.findById(task);
      if (!existingTask) {
        res.status(404);
        throw new Error('Associated task not found');
      }
      if (existingTask.user.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('Not authorized to link an activity to this task');
      }
    }

    const newTimer = await ActivityLog.create({
      user: req.user._id,
      task: task || undefined,
      title,
      category,
      activityType,
      startTime: new Date(), // Starts right now
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Timer started',
      data: newTimer,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      res.status(400);
    }
    next(error);
  }
};

// @desc    Stop the currently running activity timer
// @route   PUT /api/activities/stop
// @access  Private
const stopTimer = async (req, res, next) => {
  try {
    // Find the user's currently running timer
    const activeTimer = await ActivityLog.findOne({
      user: req.user._id,
      endTime: { $exists: false },
    });

    // RULE 2: Cannot stop a timer if none is running
    if (!activeTimer) {
      res.status(404);
      throw new Error('No active timer found to stop');
    }

    activeTimer.endTime = new Date();

    // Optional: allow adding/updating notes when stopping the timer
    if (req.body && req.body.notes) {
      activeTimer.notes = req.body.notes;
    }

    // Calling .save() triggers your pre('save') hook to calculate duration automatically
    const completedActivity = await activeTimer.save();

    res.status(200).json({
      success: true,
      message: 'Timer stopped',
      data: completedActivity,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently active timer (if any)
// @route   GET /api/activities/active
// @access  Private
const getActiveTimer = async (req, res, next) => {
  try {
    const activeTimer = await ActivityLog.findOne({
      user: req.user._id,
      endTime: { $exists: false },
    }).populate('task', 'title status category');

    res.status(200).json({
      success: true,
      data: activeTimer || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all activities for logged-in user (with filtering, sorting & pagination)
// @route   GET /api/activities
// @access  Private
const getActivities = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };

    if (req.query.activityType) filter.activityType = req.query.activityType;
    if (req.query.category) {
      filter.category = { $regex: req.query.category, $options: 'i' };
    }
    if (req.query.task) filter.task = req.query.task;

    // Sorting
    const allowedSortFields = ['startTime', 'endTime', 'duration', 'createdAt', 'title'];
    const sortBy = allowedSortFields.includes(req.query.sortBy) ? req.query.sortBy : 'startTime';
    const order = req.query.order === 'asc' ? 1 : -1;

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [activities, totalItems] = await Promise.all([
      ActivityLog.find(filter)
        .populate('task', 'title category status')
        .sort({ [sortBy]: order })
        .skip(skip)
        .limit(limit),
      ActivityLog.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalItems / limit) || 1;

    res.status(200).json({
      success: true,
      count: activities.length,
      pagination: {
        totalItems,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Delete an activity log
// @route   DELETE /api/activities/:id
// @access  Private
const deleteActivity = async (req, res, next) => {
  try {
    const activity = await ActivityLog.findById(req.params.id);

    if (!activity) {
      res.status(404);
      throw new Error('Activity log not found');
    }

    if (activity.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this activity');
    }

    await activity.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Activity log deleted',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  logManualActivity,
  startTimer,
  stopTimer,
  getActiveTimer,
  getActivities,
  deleteActivity,
};
