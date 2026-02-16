require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const connectDB = require('../config/db');

// Import Models
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Result = require('../models/Result');
const Timetable = require('../models/Timetable');
const Notice = require('../models/Notice');
const ActivityReport = require('../models/ActivityReport');

const verify = async () => {
    try {
        await connectDB();
        console.log('--- Verifying Database State ---');

        const studentCount = await User.countDocuments({ role: 'Student' });
        const teacherCount = await User.countDocuments({ role: 'Teacher' });
        const adminCount = await User.countDocuments({ role: 'Admin' });
        const attendanceCount = await Attendance.countDocuments({});
        const resultCount = await Result.countDocuments({});
        const timetableCount = await Timetable.countDocuments({});
        const noticeCount = await Notice.countDocuments({});
        const activityCount = await ActivityReport.countDocuments({});

        console.log(`Students remaining: ${studentCount}`);
        console.log(`Teachers remaining: ${teacherCount}`);
        console.log(`Admins remaining: ${adminCount}`);
        console.log(`Attendance records remaining: ${attendanceCount}`);
        console.log(`Result records remaining: ${resultCount}`);
        console.log(`Timetable records remaining: ${timetableCount}`);
        console.log(`Notice records remaining: ${noticeCount}`);
        console.log(`Activity reports remaining: ${activityCount}`);

        if (studentCount === 0 && teacherCount === 0 && attendanceCount === 0 && resultCount === 0 && timetableCount === 0 && noticeCount === 0 && activityCount === 0) {
            console.log('✅ DATABASE IS CLEAN');
        } else {
            console.warn('⚠️ DATABASE STILL HAS DATA');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Verification failed:', error.message);
        process.exit(1);
    }
};

verify();
