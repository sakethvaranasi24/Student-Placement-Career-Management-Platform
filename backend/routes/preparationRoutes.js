const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/preparationController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { CATEGORIES } = require('../models/PreparationTask');

router
  .route('/')
  .get(protect, ctrl.getTasks)
  .post(
    protect,
    authorize('admin'),
    [
      body('title').trim().notEmpty().withMessage('Task title is required'),
      body('description').trim().notEmpty().withMessage('Question details are required'),
      body('category').optional().isIn(CATEGORIES).withMessage('Invalid preparation category'),
      body('dueDate').optional().isISO8601().withMessage('Invalid due date'),
      body('questionYear')
        .if((value, { req }) => req.body.category === 'Previous Year Questions')
        .isInt({ min: 1990, max: 2100 })
        .withMessage('A valid question year is required for previous-year questions'),
      body('questionDate')
        .if((value, { req }) => req.body.category === 'Previous Year Questions')
        .isISO8601()
        .withMessage('A valid question date is required for previous-year questions'),
      body('completed').optional().isBoolean(),
    ],
    validate,
    ctrl.createTask
  );

router
  .route('/:id')
  .put(
    protect,
    authorize('admin'),
    [
      body('title').optional().trim().notEmpty(),
      body('category').optional().isIn(CATEGORIES),
      body('dueDate').optional().isISO8601(),
      body('questionYear')
        .if((value, { req }) => req.body.category === 'Previous Year Questions')
        .isInt({ min: 1990, max: 2100 }),
      body('questionDate')
        .if((value, { req }) => req.body.category === 'Previous Year Questions')
        .isISO8601(),
      body('completed').optional().isBoolean(),
    ],
    validate,
    ctrl.updateTask
  )
  .delete(protect, authorize('admin'), ctrl.deleteTask);

module.exports = router;
