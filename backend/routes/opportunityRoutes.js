const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/opportunityController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const resumeMemoryUpload = require('../middleware/resumeMemoryUpload');

router.use(protect);

// All authenticated users can browse opportunities
router.get('/', ctrl.getOpportunities);
router.get('/:id', ctrl.getOpportunity);
router.post('/:id/fitment', authorize('student'), resumeMemoryUpload.single('resume'), ctrl.checkFitment);

// Admin-only management
router.post(
  '/',
  authorize('admin'),
  [
    body('companyName').trim().notEmpty().withMessage('Company name is required'),
    body('jobTitle').trim().notEmpty().withMessage('Job title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('employmentType').isIn(['Job', 'Internship', 'Hackathon']).withMessage('Employment type must be Job, Internship or Hackathon'),
    body('applicationDeadline').isISO8601().withMessage('Valid application deadline is required'),
    body('isPublished').optional().isBoolean(),
  ],
  validate,
  ctrl.createOpportunity
);

router.put('/:id', authorize('admin'), ctrl.updateOpportunity);
router.delete('/:id', authorize('admin'), ctrl.deleteOpportunity);

module.exports = router;
