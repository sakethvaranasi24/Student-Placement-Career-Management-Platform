const router = require('express').Router();
const ctrl = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard', ctrl.getDashboard);
router.get('/applications', ctrl.getApplications);
router.get('/progress', ctrl.getProgress);

module.exports = router;
