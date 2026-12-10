const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/profileController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const resumeUpload = require('../middleware/resumeUpload');

router.use(protect);

router.get('/', ctrl.getProfile);

router.put(
  '/',
  resumeUpload.single('resume'),
  [
    body('fullName').optional().trim().notEmpty().withMessage('Full name cannot be empty'),
    body('graduationYear').optional().isInt({ min: 2000, max: 2100 }).withMessage('Invalid graduation year'),
    body('cgpa').optional({ nullable: true }).isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
  ],
  validate,
  ctrl.updateProfile
);

module.exports = router;
