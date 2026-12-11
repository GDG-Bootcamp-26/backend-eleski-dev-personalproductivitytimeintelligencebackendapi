const express = require('express');
const router = express.Router();
const {
  logManualActivity,
  startTimer,
  stopTimer,
  getActiveTimer,
  getActivities,
  deleteActivity,
} = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware'); // Match your exact middleware filename

// Protect all activity routes
router.use(protect);

// Timer routes (Keep these above /:id so Express doesn't mistake "start" or "stop" for an ID)
router.post('/start', startTimer);
router.put('/stop', stopTimer);
router.get('/active', getActiveTimer);

// Manual logging & listing routes
router.route('/')
  .post(logManualActivity)
  .get(getActivities);

router.route('/:id')
  .delete(deleteActivity);

module.exports = router;
