const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Activity log must belong to a user'],
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task', // Optional: links to a Task if this activity was for a specific task
    },
    title: {
      type: String,
      required: [true, 'Please add an activity title'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: [50, 'Category cannot exceed 50 characters'],
    },
    activityType: {
      type: String,
      required: [true, 'Please specify the activity type'],
      enum: {
        values: ['study', 'work', 'coding', 'meeting', 'break', 'other'],
        message: '{VALUE} is not a valid activity type',
      },
      default: 'other',
    },
    startTime: {
      type: Date,
      required: [true, 'Please add a start time'],
    },
    endTime: {
      type: Date,
      validate: {
        validator: function (value) {
          if (!this.startTime || !value) return true;
          return value >= this.startTime;
        },
        message: 'End time must be after or equal to start time',
      },
    },
    duration: {
      type: Number, // Stored in minutes
      min: [0, 'Duration cannot be negative'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Automatically calculate duration (in minutes) if startTime & endTime are provided
activityLogSchema.pre('save', function (next) {
  if (this.startTime && this.endTime && !this.duration) {
    const diffInMs = this.endTime - this.startTime;
    this.duration = Math.round(diffInMs / (1000 * 60)); // Convert milliseconds to minutes
  }
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);
