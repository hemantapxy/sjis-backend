const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const checkRole = require('../middleware/checkRole');
const { getResults, getAttendance, getAcademicYears, getNotices, getActivityReports, getAssignments, submitAssignment } = require('../controllers/studentController');

router.get('/results', auth, checkRole('Student'), getResults);
router.get('/attendance', auth, checkRole('Student'), getAttendance);
router.get('/activity-reports', auth, checkRole('Student'), getActivityReports);
router.get('/academic-years', auth, checkRole('Student'), getAcademicYears);
router.get('/notices', auth, checkRole('Student'), getNotices);
router.get('/assignments', auth, checkRole('Student'), getAssignments);
router.post('/assignments/:id/submit', auth, checkRole('Student'), submitAssignment);

module.exports = router;
