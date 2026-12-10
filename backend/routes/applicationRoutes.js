const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const resumeUpload = require('../middleware/resumeUpload');

router.use(protect);

router
  .route('/')
  .get(ctrl.getApplications)
  .post(
    resumeUpload.single('resume'),
    [
      body('companyName').trim().notEmpty().withMessage('Company name is required'),
      body('jobTitle').trim().notEmpty().withMessage('Job title is required'),
      body('employmentType').isIn(['Job', 'Internship', 'Hackathon']).withMessage('Employment type must be Job, Internship or Hackathon'),
      body('status').optional().isIn(['Applied', 'Shortlisted', 'Assessment', 'Interview', 'Selected', 'Rejected']),
      body('applicationDate').optional().isISO8601().withMessage('Invalid application date'),
    ],
    validate,
    ctrl.createApplication
  );

router
  .route('/:id')
  .get(ctrl.getApplication)
  .put(
    [
      body('companyName').optional().trim().notEmpty().withMessage('Company name cannot be empty'),
      body('jobTitle').optional().trim().notEmpty().withMessage('Job title cannot be empty'),
      body('employmentType').optional().isIn(['Job', 'Internship', 'Hackathon']),
      body('status').optional().isIn(['Applied', 'Shortlisted', 'Assessment', 'Interview', 'Selected', 'Rejected']),
    ],
    validate,
    ctrl.updateApplication
  )
  .delete(ctrl.deleteApplication);

module.exports = router;
