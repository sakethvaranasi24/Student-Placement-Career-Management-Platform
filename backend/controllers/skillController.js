const Skill = require('../models/Skill');
const { AppError } = require('../utils/AppError');
const { getPagination, buildMeta } = require('../utils/pagination');

// @route  GET /api/skills?category=&status=&search=&page=&limit=
exports.getSkills = async (req, res, next) => {
  try {
    const { category, status, search } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const query = { userId: req.user._id };
    if (category) query.category = category;
    if (status) query.learningStatus = status;
    if (search) query.skillName = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const [items, total] = await Promise.all([
      Skill.find(query).sort({ learningStatus: 1, skillName: 1 }).skip(skip).limit(limit),
      Skill.countDocuments(query),
    ]);

    res.status(200).json({ success: true, count: items.length, data: items, pagination: buildMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/skills
exports.createSkill = async (req, res, next) => {
  try {
    const skill = await Skill.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, message: 'Skill added.', data: skill });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/skills/:id
exports.updateSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!skill) return next(new AppError('Skill not found.', 404));
    res.status(200).json({ success: true, message: 'Skill updated.', data: skill });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/skills/:id
exports.deleteSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!skill) return next(new AppError('Skill not found.', 404));
    res.status(200).json({ success: true, message: 'Skill deleted.' });
  } catch (err) {
    next(err);
  }
};
