const Result = require('../models/Result');
const AcademicYear = require('../models/AcademicYear');
const ActivityReport = require('../models/ActivityReport');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { calculateRisk } = require('../utils/riskCalculator');
const { getBenchmarkPercentage, getBenchmarkValue } = require('../utils/benchmarkUtility');

const getResults = async (req, res) => {
  try {
    const { academicYear } = req.query;
    const query = { student: req.user.id };
    if (academicYear) {
      query.academicYear = academicYear;
    }
    const results = await Result.find(query).lean();

    // Enrich results with benchmark data
    const enrichedResults = results.map(result => {
      const marks = Number(result.marks) || 0;
      const totalMarks = Number(result.totalMarks) || 100; // Fallback to 100 to avoid division by zero

      const benchmarkPercentage = getBenchmarkPercentage(result.subject);
      const benchmarkMarks = getBenchmarkValue(result.subject, totalMarks);
      const studentPercentage = (marks / totalMarks) * 100;
      const variance = studentPercentage - benchmarkPercentage;

      return {
        ...result,
        benchmarkPercentage,
        benchmarkMarks: Number((benchmarkMarks || 0).toFixed(1)),
        studentPercentage: Number((studentPercentage || 0).toFixed(1)),
        variance: Number((variance || 0).toFixed(1)),
        status: studentPercentage >= benchmarkPercentage + 10
          ? 'Exceeds Benchmark'
          : studentPercentage >= benchmarkPercentage
            ? 'Meets Benchmark'
            : 'Below Benchmark'
      };
    });

    res.json(enrichedResults);
  } catch (error) {
    console.error('Error fetching results:', error);
    res.status(500).json({ message: 'Error fetching results', error: error.message });
  }
};

const getAttendance = async (req, res) => {
  try {
    const { academicYear } = req.query;
    const Attendance = require('../models/Attendance');
    const query = { student: req.user.id };
    if (academicYear) {
      query.academicYear = academicYear;
    }
    const attendance = await Attendance.find(query).lean();

    // Calculate risk based on regular attendance
    const regularAttendance = attendance.filter(a => (a.attendanceType?.trim() || 'Regular') === 'Regular');
    const riskData = calculateRisk(regularAttendance);

    res.json({
      records: attendance,
      risk: riskData
    });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ message: 'Error fetching attendance', error: error.message });
  }
};

const getAcademicYears = async (req, res) => {
  try {
    const academicYears = await AcademicYear.find();
    res.json(academicYears);
  } catch (error) {
    console.error('Error fetching academic years:', error);
    res.status(500).json({ message: 'Error fetching academic years', error: error.message });
  }
};

const getNotices = async (req, res) => {
  try {
    const Notice = require('../models/Notice');
    const notices = await Notice.find({
      targetAudience: { $in: ['All', 'Student'] }
    });
    res.json(notices);
  } catch (error) {
    console.error('Error fetching notices:', error);
    res.status(500).json({ message: 'Error fetching notices', error: error.message });
  }
};

const getActivityReports = async (req, res) => {
  try {
    const { academicYear } = req.query;
    const query = { student: req.user.id };
    if (academicYear) {
      query.academicYear = academicYear;
    }
    const reports = await ActivityReport.find(query).populate('academicYear', 'yearName');
    res.json(reports);
  } catch (error) {
    console.error('Error fetching activity reports:', error);
    res.status(500).json({ message: 'Error fetching activity reports', error: error.message });
  }
};

const getAssignments = async (req, res) => {
  try {
    const { academicYear } = req.query;
    // Assuming student has a 'course' or 'class' field in their profile, 
    // but the schema uses 'course'. Let's use that.
    const studentClass = req.user.course;

    const query = { class: studentClass };
    if (academicYear) query.academicYear = academicYear;

    const assignments = await Assignment.find(query).sort({ createdAt: -1 }).lean();

    // Attach submission status
    const assignmentsWithStatus = await Promise.all(assignments.map(async (assignment) => {
      const submission = await Submission.findOne({
        assignmentId: assignment._id,
        studentId: req.user.id
      });
      return {
        ...assignment,
        submission: submission || null
      };
    }));

    res.json(assignmentsWithStatus);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignments', error: error.message });
  }
};

const submitAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    // Upsert submission
    const submission = await Submission.findOneAndUpdate(
      { assignmentId: id, studentId: req.user.id },
      {
        content,
        submissionDate: new Date(),
        status: 'Submitted'
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({ message: 'Assignment submitted successfully', submission });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting assignment', error: error.message });
  }
};

module.exports = { getResults, getAttendance, getAcademicYears, getNotices, getActivityReports, getAssignments, submitAssignment };
