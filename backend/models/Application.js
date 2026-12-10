const mongoose = require('mongoose');

const APPLICATION_STATUSES = ['Applied', 'Shortlisted', 'Assessment', 'Interview', 'Selected', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyName: { type: String, required: [true, 'Company name is required'], trim: true },
    jobTitle: { type: String, required: [true, 'Job title is required'], trim: true },
    jobDescription: { type: String, default: '' },
    location: { type: String, trim: true, default: '' },
    salary: { type: String, trim: true, default: '' },
    employmentType: {
      type: String,
      enum: ['Job', 'Internship', 'Hackathon'],
      required: [true, 'Employment type is required'],
    },
    requiredSkills: [{ type: String, trim: true }],
    extractedSkills: [{ type: String, trim: true }],
    matchedSkills: [{ type: String, trim: true }],
    missingSkills: [{ type: String, trim: true }],
    skillMatchScore: { type: Number, min: 0, max: 100, default: null },
    resumeFileName: { type: String, trim: true, default: '' },
    resumeFilePath: { type: String, trim: true, default: '' },
    opportunityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', default: null, index: true },
    applicationDate: { type: Date, default: Date.now },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied', index: true },
    notes: { type: String, default: '' },
    adminReview: {
      status: { type: String, enum: ['Pending', 'Suitable', 'Not Suitable'], default: 'Pending' },
      score: { type: Number, min: 0, max: 100, default: null },
      notes: { type: String, default: '' },
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      reviewedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, companyName: 'text', jobTitle: 'text' });
applicationSchema.index(
  { userId: 1, opportunityId: 1 },
  { unique: true, partialFilterExpression: { opportunityId: { $type: 'objectId' } } }
);

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = APPLICATION_STATUSES;
