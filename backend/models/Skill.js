const mongoose = require('mongoose');

const CATEGORIES = [
  'Programming Languages',
  'DSA',
  'Web Development',
  'Database Management',
  'Artificial Intelligence',
  'Cloud Computing',
  'Tools and Technologies',
];
const PROFICIENCIES = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const LEARNING_STATUSES = ['Not Started', 'Learning', 'Completed'];

const skillSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    skillName: { type: String, required: [true, 'Skill name is required'], trim: true },
    category: { type: String, enum: CATEGORIES, required: [true, 'Category is required'] },
    proficiency: { type: String, enum: PROFICIENCIES, default: 'Beginner' },
    learningStatus: { type: String, enum: LEARNING_STATUSES, default: 'Not Started' },
  },
  { timestamps: true }
);

skillSchema.index({ userId: 1, skillName: 1 }, { unique: true });

module.exports = mongoose.model('Skill', skillSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.PROFICIENCIES = PROFICIENCIES;
module.exports.LEARNING_STATUSES = LEARNING_STATUSES;
