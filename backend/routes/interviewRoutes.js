const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(protect);

router
  .route('/')
  .get(ctrl.getInterviews)
  .post(
    [
      body('companyName').trim().notEmpty().withMessage('Company name is required'),
      body('jobTitle').trim().notEmpty().withMessage('Job title is required'),
      body('interviewDate').isISO8601().withMessage('Valid interview date is required'),
      body('interviewTime').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Interview time must be in HH:MM (24h) format'),
      body('interviewMode').optional().isIn(['Online', 'In-Person', 'Phone']),
      body('status').optional().isIn(['Scheduled', 'Completed', 'Cancelled']),
    ],
    validate,
    ctrl.createInterview
  );

router
  .route('/:id')
  .put(
    [
      body('interviewDate').optional().isISO8601(),
      body('interviewTime').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/),
      body('status').optional().isIn(['Scheduled', 'Completed', 'Cancelled']),
    ],
    validate,
    ctrl.updateInterview
  )
  .delete(ctrl.deleteInterview);

module.exports = router;
