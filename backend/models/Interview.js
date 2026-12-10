const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyName: { type: String, required: [true, 'Company name is required'], trim: true },
    jobTitle: { type: String, required: [true, 'Job title is required'], trim: true },
    interviewRound: {
      type: String,
      enum: ['Round 1', 'Round 2', 'Round 3', 'HR Round', 'Technical Round', 'Final Round'],
      default: 'Round 1',
    },
    interviewDate: { type: Date, required: [true, 'Interview date is required'] },
    interviewTime: { type: String, required: [true, 'Interview time is required'], match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    interviewMode: { type: String, enum: ['Online', 'In-Person', 'Phone'], default: 'Online' },
    meetingLink: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled', index: true },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

interviewSchema.index({ userId: 1, interviewDate: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
