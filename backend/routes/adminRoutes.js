const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/students', ctrl.getStudents);
router.get('/dashboard', ctrl.getDashboard);
router.get('/applications', ctrl.getAllApplications);
router.put('/applications/:id/review', ctrl.reviewApplication);
router.delete('/students/:id', ctrl.deleteStudent);

module.exports = router;
