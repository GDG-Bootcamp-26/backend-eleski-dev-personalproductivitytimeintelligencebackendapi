const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskcontroller');
const { protect } = require('../middleware/authmiddleware');
const {
  validateObjectId,
  validateTaskBody,
  validatePagination,
} = require('../middleware/validaterequest');

router.use(protect);

router.route('/')
  .post(validateTaskBody, createTask)
  .get(validatePagination, getTasks);

router.route('/:id')
  .get(validateObjectId, getTaskById)
  .put(validateObjectId, validateTaskBody, updateTask)
  .delete(validateObjectId, deleteTask);

module.exports = router;
