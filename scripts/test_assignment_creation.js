const mongoose = require('mongoose');
const Assignment = require('../models/Assignment');
const User = require('../models/User');
const AcademicYear = require('../models/AcademicYear');
const connectDB = require('../config/db');

const test = async () => {
    try {
        require('dotenv').config({ path: __dirname + '/../.env' });
        await connectDB();

        console.log('--- Testing Assignment Creation ---');

        // 1. Get a teacher
        const teacher = await User.findOne({ role: 'Teacher' });
        if (!teacher) {
            console.error('No teacher found for test');
            process.exit(1);
        }

        // 2. Get an academic year
        const academicYear = await AcademicYear.findOne();
        if (!academicYear) {
            console.error('No academic year found for test');
            process.exit(1);
        }

        // 3. Create an assignment
        const assignmentData = {
            title: 'Test Assignment ' + Date.now(),
            description: 'Test Description',
            class: 'Class 10',
            subject: 'Mathematics',
            totalMarks: 20,
            deadline: new Date(Date.now() + 86400000), // Tomorrow
            teacherId: teacher._id,
            academicYear: academicYear._id
        };

        const assignment = await Assignment.create(assignmentData);
        console.log('Assignment created successfully:', assignment._id);

        // 4. Verify it exists
        const found = await Assignment.findById(assignment._id);
        if (found) {
            console.log('Verification successful!');
        } else {
            console.error('Verification failed: Assignment not found after creation');
        }

        // 5. Cleanup
        await Assignment.findByIdAndDelete(assignment._id);
        console.log('Cleanup successful');

        process.exit(0);
    } catch (error) {
        console.error('Test failed:', error);
        process.exit(1);
    }
};

test();
