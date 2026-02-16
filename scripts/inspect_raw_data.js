require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const Attendance = require('../models/Attendance');
const Result = require('../models/Result');

const inspect = async () => {
    try {
        await connectDB();
        console.log('--- Inspecting Raw Data ---');

        const rawAttendance = await Attendance.find({}).lean();
        console.log('\nRaw Attendance (first 5):');
        console.log(JSON.stringify(rawAttendance.slice(0, 5), null, 2));

        const rawResults = await Result.find({}).lean();
        console.log('\nRaw Results (first 5):');
        console.log(JSON.stringify(rawResults.slice(0, 5), null, 2));

        process.exit(0);
    } catch (error) {
        console.error('Inspection failed:', error);
        process.exit(1);
    }
};

inspect();
