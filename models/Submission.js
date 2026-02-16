const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    assignmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assignment',
        required: true
    },
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String, // Text or Link
        required: true
    },
    submissionDate: {
        type: Date,
        default: Date.now
    },
    marks: {
        type: Number
    },
    feedback: {
        type: String
    },
    status: {
        type: String,
        enum: ['Submitted', 'Graded'],
        default: 'Submitted'
    }
}, { timestamps: true });

module.exports = mongoose.model('Submission', submissionSchema);
