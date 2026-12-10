const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/skillController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { CATEGORIES, PROFICIENCIES, LEARNING_STATUSES } = require('../models/Skill');

router.use(protect);

router
  .route('/')
  .get(ctrl.getSkills)
  .post(
    [
      body('skillName').trim().notEmpty().withMessage('Skill name is required'),
      body('category').isIn(CATEGORIES).withMessage('Invalid skill category'),
      body('proficiency').optional().isIn(PROFICIENCIES),
      body('learningStatus').optional().isIn(LEARNING_STATUSES),
    ],
    validate,
    ctrl.createSkill
  );

router
  .route('/:id')
  .put(
    [
      body('skillName').optional().trim().notEmpty(),
      body('category').optional().isIn(CATEGORIES),
      body('proficiency').optional().isIn(PROFICIENCIES),
      body('learningStatus').optional().isIn(LEARNING_STATUSES),
    ],
    validate,
    ctrl.updateSkill
  )
  .delete(ctrl.deleteSkill);

module.exports = router;
