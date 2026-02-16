// const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

// Since we need a token, we might need to login first or just assume it's running and we can bypass auth for local tests if possible, 
// but it's better to just run the functions directly if we can, or mock the request/response.
// Since these are controllers, let's create a small script that requires them and mocks req/res.

const { getStudentAttendance, getStudentReports, getStudentActivityReports, getAnalytics } = require('../controllers/adminController');
const User = require('../models/User');
const connectDB = require('../config/db');

const test = async () => {
    try {
        require('dotenv').config({ path: __dirname + '/../.env' });
        await connectDB();

        console.log('--- Testing API Fixes ---');

        // Mock res object
        const res = {
            json: (data) => {
                console.log('Response:', JSON.stringify(data, null, 2));
                return data;
            },
            status: (code) => ({
                json: (data) => {
                    console.error(`Error (${code}):`, data);
                    return data;
                }
            })
        };

        // 1. Test getAnalytics (Admin exclusion)
        console.log('\nTesting getAnalytics...');
        await getAnalytics({}, res);

        // 2. Test getStudentAttendance (All records)
        console.log('\nTesting getStudentAttendance (All)...');
        await getStudentAttendance({ query: {} }, res);

        // 3. Test getStudentReports (All records)
        console.log('\nTesting getStudentReports (All)...');
        await getStudentReports({ query: {} }, res);

        // 4. Test getStudentActivityReports (All records)
        console.log('\nTesting getStudentActivityReports (All)...');
        await getStudentActivityReports({ query: {} }, res);

        process.exit(0);
    } catch (error) {
        console.error('Test failed:', error);
        process.exit(1);
    }
};

test();
