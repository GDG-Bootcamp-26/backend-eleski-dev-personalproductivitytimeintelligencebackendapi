const mongoose = require('mongoose');

// Validate MongoDB ObjectId in req.params.id
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    return next(new Error(`Invalid ID format: ${req.params.id}`));
  }
  next();
};

// Validate Task creation & update payloads
const validateTaskBody = (req, res, next) => {
  const { title, status, priority, plannedStart, plannedEnd } = req.body;
  const allowedStatuses = ['pending', 'in-progress', 'completed'];
  const allowedPriorities = ['low', 'medium', 'high'];

  // Require title on POST
  if (req.method === 'POST' && (!title || typeof title !== 'string' || !title.trim())) {
    res.status(400);
    return next(new Error('Task title is required and must be a non-empty string'));
  }

  if (status && !allowedStatuses.includes(status)) {
    res.status(400);
    return next(new Error(`Invalid status. Allowed values: ${allowedStatuses.join(', ')}`));
  }

  if (priority && !allowedPriorities.includes(priority)) {
    res.status(400);
    return next(new Error(`Invalid priority. Allowed values: ${allowedPriorities.join(', ')}`));
  }

  if (plannedStart && isNaN(new Date(plannedStart).getTime())) {
    res.status(400);
    return next(new Error('Invalid plannedStart date format'));
  }

  if (plannedEnd && isNaN(new Date(plannedEnd).getTime())) {
    res.status(400);
    return next(new Error('Invalid plannedEnd date format'));
  }

  if (plannedStart && plannedEnd && new Date(plannedEnd) <= new Date(plannedStart)) {
    res.status(400);
    return next(new Error('plannedEnd must be later than plannedStart'));
  }

  next();
};

// Validate Activity creation & update payloads
const validateActivityBody = (req, res, next) => {
  const { title, activityType, startTime, endTime, task } = req.body;
  const allowedTypes = ['study', 'work', 'coding', 'meeting', 'break', 'other'];

  if (req.method === 'POST' && (!title || typeof title !== 'string' || !title.trim())) {
    res.status(400);
    return next(new Error('Activity title is required and must be a non-empty string'));
  }

  if (activityType && !allowedTypes.includes(activityType)) {
    res.status(400);
    return next(new Error(`Invalid activityType. Allowed values: ${allowedTypes.join(', ')}`));
  }

  if (task && !mongoose.Types.ObjectId.isValid(task)) {
    res.status(400);
    return next(new Error('Invalid linked task ID format'));
  }

  if (startTime && isNaN(new Date(startTime).getTime())) {
    res.status(400);
    return next(new Error('Invalid startTime date format'));
  }

  if (endTime && isNaN(new Date(endTime).getTime())) {
    res.status(400);
    return next(new Error('Invalid endTime date format'));
  }

  if (startTime && endTime && new Date(endTime) <= new Date(startTime)) {
    res.status(400);
    return next(new Error('endTime must be later than startTime'));
  }

  next();
};

// Validate pagination query parameters (?page & ?limit)
const validatePagination = (req, res, next) => {
  const { page, limit } = req.query;

  if (page !== undefined && (!Number.isInteger(Number(page)) || Number(page) < 1)) {
    res.status(400);
    return next(new Error('Query parameter "page" must be a positive integer (>= 1)'));
  }

  if (
    limit !== undefined &&
    (!Number.isInteger(Number(limit)) || Number(limit) < 1 || Number(limit) > 100)
  ) {
    res.status(400);
    return next(new Error('Query parameter "limit" must be an integer between 1 and 100'));
  }

  next();
};

module.exports = {
  validateObjectId,
  validateTaskBody,
  validateActivityBody,
  validatePagination,
};
