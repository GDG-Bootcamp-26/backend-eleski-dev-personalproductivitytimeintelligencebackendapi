const express = require('express');
const router = express.Router();
const {
  logManualActivity,
  startTimer,
  stopTimer,
  getActiveTimer,
  getActivities,
  deleteActivity,
} = require('../controllers/activitycontroller');
const { protect } = require('../middleware/authmiddleware');
const {
  validateObjectId,
  validateActivityBody,
  validatePagination,
} = require('../middleware/validaterequest');

// Protect all activity routes
router.use(protect);

// Timer routes (Keep these above /:id so Express doesn't mistake "start" or "stop" for an ID)
router.post('/start', validateActivityBody, startTimer);
router.put('/stop', stopTimer);
router.get('/active', getActiveTimer);

// Manual logging & listing routes
router.route('/')
  .post(validateActivityBody, logManualActivity)
  .get(validatePagination, getActivities);

router.route('/:id')
  .delete(validateObjectId, deleteActivity);

module.exports = router;
