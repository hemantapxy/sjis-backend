const Timetable = require('../models/Timetable');
const User = require('../models/User');

const createTimetable = async (req, res) => {
    try {
        const { branch, semester, academicYear, day, timeSlot, subject, teacherId } = req.body;

        // Verify teacher exists and get name
        const teacher = await User.findById(teacherId);
        if (!teacher || teacher.role !== 'Teacher') {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        const newEntry = await Timetable.create({
            branch,
            semester,
            academicYear,
            day,
            timeSlot,
            subject,
            teacherId,
            teacherName: teacher.name
        });

        res.json({ message: 'Timetable entry created successfully', timetable: newEntry });
    } catch (error) {
        console.error('Error in createTimetable:', error);
        res.status(500).json({ message: 'Error creating timetable entry', error: error.message });
    }
};

const getTimetableForStudent = async (req, res) => {
    try {
        const { branch } = req.query; // Assuming student sends their branch
        // Ideally, we could also get this from the logged-in user's profile if we trust the token

        // If no branch provided in query, try to get from logged-in user
        let targetBranch = branch;
        if (!targetBranch) {
            // req.user is populated by auth middleware
            const user = await User.findById(req.user.id);
            if (user && user.role === 'Student') {
                targetBranch = user.course;
            }
        }

        if (!targetBranch) {
            return res.status(400).json({ message: 'Branch information is required' });
        }

        const timetable = await Timetable.findByBranch(targetBranch);
        res.json(timetable);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching timetable', error: error.message });
    }
};

const getTimetableForTeacher = async (req, res) => {
    try {
        // req.user.id from auth middleware
        const teacherId = req.user.id;
        const timetable = await Timetable.findByTeacher(teacherId);
        res.json(timetable);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching timetable', error: error.message });
    }
};

module.exports = { createTimetable, getTimetableForStudent, getTimetableForTeacher };
