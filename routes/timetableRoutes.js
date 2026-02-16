const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const checkRole = require('../middleware/checkRole');
const { createTimetable, getTimetableForStudent, getTimetableForTeacher } = require('../controllers/timetableController');

// Admin creates timetable
router.post('/create', auth, checkRole('admin'), createTimetable);

// Student views their timetable
router.get('/student', auth, checkRole('Student'), getTimetableForStudent);

// Teacher views their timetable
router.get('/teacher', auth, checkRole('Teacher'), getTimetableForTeacher);

module.exports = router;
