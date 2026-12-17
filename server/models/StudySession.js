const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    subject: { type: String, required: [true, 'Subject is required'], trim: true },
    topic: { type: String, required: [true, 'Topic is required'], trim: true },
    studyDate: { type: Date, required: [true, 'Study date is required'] },
    duration: {
      type: Number, required: [true, 'Duration is required'],
      validate: { validator: (v) => v > 0, message: 'Duration must be greater than 0' },
    },
    reminderTime: {
      type: String, required: [true, 'Reminder time is required'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Reminder time must be HH:mm'],
    },
    status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudySession', sessionSchema);
