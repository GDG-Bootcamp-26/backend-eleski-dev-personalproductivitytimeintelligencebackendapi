const express = require('express');
const router = express.Router();
const {
  getDailyTotals,
  getCategoryTotals,
  getDistractionStats,
  getPlannedVsActual,
} = require('../controllers/analyticscontroller');
const { protect } = require('../middleware/authmiddleware');

router.use(protect);

router.get('/daily', getDailyTotals);
router.get('/categories', getCategoryTotals);
router.get('/distractions', getDistractionStats);
router.get('/planned-vs-actual', getPlannedVsActual);

module.exports = router;
