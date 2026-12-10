const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: [true, 'Company name is required'], trim: true, index: true },
    jobTitle: { type: String, required: [true, 'Job title is required'], trim: true },
    description: { type: String, required: [true, 'Description is required'] },
    requiredSkills: [{ type: String, trim: true }],
    eligibility: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    salary: { type: String, trim: true, default: '' },
    employmentType: {
      type: String,
      enum: ['Job', 'Internship', 'Hackathon'],
      required: [true, 'Employment type is required'],
      index: true,
    },
    applicationDeadline: { type: Date, required: [true, 'Application deadline is required'] },
    timeline: [{
      title: { type: String, trim: true, required: true },
      date: { type: Date },
      description: { type: String, trim: true, default: '' },
    }],
    isPublished: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

opportunitySchema.index({ companyName: 1, jobTitle: 1 });
opportunitySchema.index({ applicationDeadline: 1 });

module.exports = mongoose.model('Opportunity', opportunitySchema);
