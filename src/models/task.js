const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task must belong to a user'],
    },
    title: {
      type: String,
      required: [true, 'Please add a task title'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: [50, 'Category cannot exceed 50 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'in-progress', 'completed'],
        message: '{VALUE} is not a valid status',
      },
      default: 'pending',
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: '{VALUE} is not a valid priority',
      },
      default: 'medium',
    },
    plannedStart: {
      type: Date,
    },
    plannedEnd: {
      type: Date,
      validate: {
        validator: function (value) {
          // Only check if both plannedStart and plannedEnd exist
          if (!this.plannedStart || !value) return true;
          return value >= this.plannedStart;
        },
        message: 'Planned end date must be after or equal to planned start date',
      },
    },
    dueDate: {
      type: Date,
    },
    
  },
  {
    timestamps: true, // Automatically creates 'createdAt' and 'updatedAt'
  }
);

module.exports = mongoose.model('Task', taskSchema);
