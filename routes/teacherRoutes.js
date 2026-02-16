const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const checkRole = require('../middleware/checkRole');
const { addResult, addAttendance, getStudents, getAcademicYears, getNotices, addActivityReport, getBranches, getSubjects, createAssignment, getAssignments, getAssignmentSubmissions, gradeSubmission } = require('../controllers/teacherController');

router.post('/results', auth, checkRole('Teacher'), addResult);
router.post('/attendance', auth, checkRole('Teacher'), addAttendance);
router.post('/activity-reports', auth, checkRole('Teacher'), addActivityReport);
router.get('/students', auth, checkRole('Teacher'), getStudents);
router.get('/branches', auth, checkRole('Teacher'), getBranches);
router.get('/subjects', auth, checkRole('Teacher'), getSubjects);
router.get('/academic-years', auth, checkRole('Teacher'), getAcademicYears);
router.get('/notices', auth, checkRole('Teacher'), getNotices);
router.post('/assignments', auth, checkRole('Teacher'), createAssignment);
router.get('/assignments', auth, checkRole('Teacher'), getAssignments);
router.get('/assignments/:id/submissions', auth, checkRole('Teacher'), getAssignmentSubmissions);
router.post('/submissions/:id/grade', auth, checkRole('Teacher'), gradeSubmission);

module.exports = router;
