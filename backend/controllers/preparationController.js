const PreparationTask = require('../models/PreparationTask');
const { AppError } = require('../utils/AppError');
const { getPagination, buildMeta } = require('../utils/pagination');

// @route  GET /api/preparation?category=&completed=&search=
exports.getTasks = async (req, res, next) => {
  try {
    const { category, completed, search } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const query = { createdByRole: 'admin' };
    if (category) query.category = category;
    if (completed === 'true') query.completed = true;
    if (completed === 'false') query.completed = false;
    if (search) query.title = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const [items, total] = await Promise.all([
      PreparationTask.find(query).sort({ completed: 1, dueDate: 1 }).skip(skip).limit(limit),
      PreparationTask.countDocuments(query),
    ]);

    res.status(200).json({ success: true, count: items.length, data: items, pagination: buildMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/preparation
exports.createTask = async (req, res, next) => {
  try {
    const task = await PreparationTask.create({
      ...req.body,
      userId: req.user._id,
      createdByRole: 'admin',
    });
    res.status(201).json({ success: true, message: 'Task created.', data: task });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/preparation/:id
exports.updateTask = async (req, res, next) => {
  try {
    const { title, category, companyName, description, questionYear, questionDate, notes, completed, dueDate } = req.body;
    const task = await PreparationTask.findOneAndUpdate(
      { _id: req.params.id, createdByRole: 'admin' },
      { title, category, companyName, description, questionYear, questionDate, notes, completed, dueDate },
      {
      new: true,
      runValidators: true,
      }
    );
    if (!task) return next(new AppError('Task not found.', 404));
    res.status(200).json({ success: true, message: 'Task updated.', data: task });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/preparation/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await PreparationTask.findOneAndDelete({ _id: req.params.id, createdByRole: 'admin' });
    if (!task) return next(new AppError('Task not found.', 404));
    res.status(200).json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    next(err);
  }
};
