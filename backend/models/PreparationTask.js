const mongoose = require('mongoose');

const PREP_CATEGORIES = ['DSA', 'Technical', 'Aptitude', 'HR', 'Company Specific', 'Previous Year Questions'];

const preparationTaskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    createdByRole: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
    companyName: { type: String, trim: true, default: '' },
    title: { type: String, required: [true, 'Task title is required'], trim: true },
    category: { type: String, enum: PREP_CATEGORIES, default: 'DSA' },
    description: { type: String, default: '' },
    completed: { type: Boolean, default: false, index: true },
    dueDate: { type: Date },
    questionYear: { type: Number, min: 1990, max: 2100 },
    questionDate: { type: Date },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

preparationTaskSchema.index({ userId: 1, completed: 1, dueDate: 1 });

module.exports = mongoose.model('PreparationTask', preparationTaskSchema);
module.exports.CATEGORIES = PREP_CATEGORIES;
