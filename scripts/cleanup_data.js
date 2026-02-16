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

const cleanup = async () => {
    try {
        await connectDB();
        console.log('--- Starting Database Cleanup ---');

        // 1. Delete Student and Teacher users
        const userDelete = await User.deleteMany({ role: { $in: ['Student', 'Teacher'] } });
        console.log(`✅ Deleted ${userDelete.deletedCount} users (Students and Teachers)`);

        // 2. Clear related collections
        const attendanceDelete = await Attendance.deleteMany({});
        console.log(`✅ Deleted ${attendanceDelete.deletedCount} attendance records`);

        const resultDelete = await Result.deleteMany({});
        console.log(`✅ Deleted ${resultDelete.deletedCount} result records`);

        const timetableDelete = await Timetable.deleteMany({});
        console.log(`✅ Deleted ${timetableDelete.deletedCount} timetable records`);

        const noticeDelete = await Notice.deleteMany({});
        console.log(`✅ Deleted ${noticeDelete.deletedCount} notice records`);

        const activityDelete = await ActivityReport.deleteMany({});
        console.log(`✅ Deleted ${activityDelete.deletedCount} activity reports`);

        console.log('--- Cleanup Completed Successfully ---');
        process.exit(0);
    } catch (error) {
        console.error('❌ Cleanup failed:', error.message);
        process.exit(1);
    }
};

cleanup();
