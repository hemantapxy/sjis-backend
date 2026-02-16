const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const checkRole = require('../middleware/checkRole');
const { addStudent, addTeacher, getAllUsers, addAcademicYear, getAnalytics, addNotice, deleteNotice, getAllNotices, getStudentAttendance, getStudentReports, getAcademicYears, getStudentActivityReports, getAtRiskStudents } = require('../controllers/adminController');

router.post('/add-student', auth, checkRole('admin'), addStudent);
router.post('/add-teacher', auth, checkRole('admin'), addTeacher);
router.post('/add-academic-year', auth, checkRole('admin'), addAcademicYear);
router.get('/academic-years', auth, checkRole('admin'), getAcademicYears);
router.get('/activity-reports', auth, checkRole('admin'), getStudentActivityReports);
router.get('/users', auth, checkRole('admin'), getAllUsers);
router.get('/analytics', auth, checkRole('admin'), getAnalytics);
router.get('/attendance', auth, checkRole('admin'), getStudentAttendance);
router.get('/reports', auth, checkRole('admin'), getStudentReports);
router.get('/at-risk', auth, checkRole('admin'), getAtRiskStudents);

// Notice routes
router.post('/notices', auth, checkRole('admin'), addNotice);
router.delete('/notices/:id', auth, checkRole('admin'), deleteNotice);
router.get('/notices', auth, checkRole('admin'), getAllNotices);

module.exports = router;
