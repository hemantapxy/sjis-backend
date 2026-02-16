const mongoose = require('mongoose');

const activityReportSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    academicYear: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
    sports: { type: String, default: 'N/A' },
    debate: { type: String, default: 'N/A' },
    csr: { type: String, default: 'N/A' },
    sportsInfo: { type: String, default: '' },
    debateInfo: { type: String, default: '' },
    csrInfo: { type: String, default: '' },
    punctuality: { type: String, enum: ['A', 'B', 'C', 'D', 'E', 'Excellent', 'Good', 'Average', 'Poor'] },
    behavior: { type: String, enum: ['Excellent', 'Good', 'Average', 'Poor'] },
    positiveBehavior: { type: String, default: '' },
    disruptiveBehavior: { type: String, default: '' },
    communication: { type: String, enum: ['Excellent', 'Good', 'Average', 'Poor'] },
    confidence: { type: String, enum: ['Excellent', 'Good', 'Average', 'Poor'] },
    persistence: { type: String, enum: ['Excellent', 'Good', 'Average', 'Poor'] },
    selfManagement: { type: String, enum: ['Excellent', 'Good', 'Average', 'Poor'] },
    remarks: { type: String },
    date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('ActivityReport', activityReportSchema);
