const Result = require('../models/Result');
const AcademicYear = require('../models/AcademicYear');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Notice = require('../models/Notice');
const ActivityReport = require('../models/ActivityReport');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { calculateRisk } = require('../utils/riskCalculator');

const subjectMapping = {
  "Class 1": ["English", "Mathematics", "EVS", "Hindi", "Arts", "Music"],
  "Class 2": ["English", "Mathematics", "EVS", "Hindi", "Arts", "Music"],
  "Class 3": ["English", "Mathematics", "Science", "Social Studies", "Hindi", "Computer"],
  "Class 4": ["English", "Mathematics", "Science", "Social Studies", "Hindi", "Computer"],
  "Class 5": ["English", "Mathematics", "Science", "Social Studies", "Hindi", "Computer"],
  "Class 6": ["English", "Mathematics", "Science", "Social Science", "Hindi", "Sanskrit"],
  "Class 7": ["English", "Mathematics", "Science", "Social Science", "Hindi", "Sanskrit"],
  "Class 8": ["English", "Mathematics", "Science", "Social Science", "Hindi", "Sanskrit"],
  "Class 9": ["English", "Mathematics", "Science", "Social Science", "Hindi", "IT"],
  "Class 10": ["English", "Mathematics", "Science", "Social Science", "Hindi", "IT"],
  "Class 11 (Science)": ["Physics", "Chemistry", "Mathematics", "Biology", "English", "Computer Science"],
  "Class 11 (Commerce)": ["Accountancy", "Business Studies", "Economics", "Mathematics", "English", "Physical Education"],
  "Class 11 (Arts)": ["History", "Political Science", "Geography", "Economics", "English", "Psychology"],
  "Class 12 (Science)": ["Physics", "Chemistry", "Mathematics", "Biology", "English", "Computer Science"],
  "Class 12 (Commerce)": ["Accountancy", "Business Studies", "Economics", "Mathematics", "English", "Physical Education"],
  "Class 12 (Arts)": ["History", "Political Science", "Geography", "Economics", "English", "Psychology"],
  'Default': [
    'English',
    'Mathematics',
    'Science',
    'Social Science',
    'Hindi',
    'Computer'
  ]
};

const addResult = async (req, res) => {
  try {
    const { student, academicYear, subject, grade, marks, totalMarks, remarks, examType } = req.body;
    const result = await Result.create({
      student,
      teacher: req.user.id,
      academicYear,
      subject,
      grade,
      marks,
      totalMarks,
      remarks,
      examType
    });
    res.json({ message: 'Result added successfully', result });
  } catch (error) {
    res.status(500).json({ message: 'Error adding result' });
  }
};

const addAttendance = async (req, res) => {
  try {
    const { student, academicYear, date, status, remarks, subject, attendanceType, timing } = req.body;
    console.log('Received attendance payload:', { student, attendanceType, timing });
    const attendance = await Attendance.create({
      student,
      teacher: req.user.id,
      academicYear,
      date,
      status,
      remarks,
      subject,
      attendanceType,
      timing
    });
    res.json({ message: 'Attendance added successfully', attendance });
  } catch (error) {
    res.status(500).json({ message: 'Error adding attendance' });
  }
};

const getStudents = async (req, res) => {
  try {
    const { branch } = req.query;
    const query = { role: 'Student' };
    if (branch) {
      query.course = branch;
    }
    const students = await User.find(query).select('-password').lean();

    // Add risk flags
    const activeYear = await AcademicYear.findOne({ isActive: true });
    const studentsWithRisk = [];

    for (const student of students) {
      if (activeYear) {
        const attendance = await Attendance.find({
          student: student._id,
          academicYear: activeYear._id,
          $or: [
            { attendanceType: /^regular$/i },
            { attendanceType: { $exists: false } },
            { attendanceType: null }
          ]
        }).sort({ date: 1 }).lean();

        if (attendance.length > 0) {
          const riskData = calculateRisk(attendance);
          Object.assign(student, riskData);
        } else {
          student.isAtRisk = false;
        }
      } else {
        student.isAtRisk = false;
      }
      studentsWithRisk.push(student);
    }

    res.json(studentsWithRisk);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students' });
  }
};

const getBranches = async (req, res) => {
  try {
    const branches = await User.distinct('course', { role: 'Student' });
    res.json(branches.filter(b => b)); // Filter out null/undefined
  } catch (error) {
    res.status(500).json({ message: 'Error fetching branches' });
  }
};

const getSubjects = async (req, res) => {
  try {
    const { branch, year } = req.query;
    // You could also filter by year if needed, but for now we map by branch
    const subjects = subjectMapping[branch] || subjectMapping['Default'];
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subjects' });
  }
};

const getAcademicYears = async (req, res) => {
  try {
    const academicYears = await AcademicYear.find();
    res.json(academicYears);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching academic years' });
  }
};

const getNotices = async (req, res) => {
  try {
    const notices = await Notice.find({
      targetAudience: { $in: ['All', 'Teacher'] }
    });
    res.json(notices);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notices' });
  }
};

const addActivityReport = async (req, res) => {
  try {
    const { studentId: student, academicYear, sports, debate, csr, sportsInfo, debateInfo, csrInfo, punctuality, behavior, positiveBehavior, disruptiveBehavior, communication, confidence, persistence, selfManagement, remarks } = req.body;

    // Helper to handle empty strings from "Select Rating..." placeholders
    const cleanRating = (val) => (val && val.trim() !== '' ? val : undefined);

    const report = await ActivityReport.create({
      student,
      teacher: req.user.id,
      academicYear,
      sports: sports || 'N/A',
      debate: debate || 'N/A',
      csr: csr || 'N/A',
      sportsInfo,
      debateInfo,
      csrInfo,
      punctuality: cleanRating(punctuality),
      behavior: cleanRating(behavior),
      positiveBehavior,
      disruptiveBehavior,
      communication: cleanRating(communication),
      confidence: cleanRating(confidence),
      persistence: cleanRating(persistence),
      selfManagement: cleanRating(selfManagement),
      remarks
    });
    res.json({ message: 'Activity report added successfully', report });
  } catch (error) {
    console.error('Add Activity Report Error:', error);
    res.status(500).json({
      message: 'Error adding activity report',
      error: error.message,
      details: error.errors ? Object.keys(error.errors).map(key => ({ field: key, message: error.errors[key].message })) : undefined
    });
  }
};

const createAssignment = async (req, res) => {
  try {
    const { title, description, class: className, subject, totalMarks, deadline, academicYear } = req.body;
    const assignment = await Assignment.create({
      title,
      description,
      class: className,
      subject,
      totalMarks,
      deadline,
      teacherId: req.user.id,
      academicYear
    });
    res.json({ message: 'Assignment created successfully', assignment });
  } catch (error) {
    res.status(500).json({ message: 'Error creating assignment', error: error.message });
  }
};

const getAssignments = async (req, res) => {
  try {
    const { academicYear, class: className } = req.query;
    const query = { teacherId: req.user.id };
    if (academicYear) query.academicYear = academicYear;
    if (className) query.class = className;

    const assignments = await Assignment.find(query).sort({ createdAt: -1 });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignments', error: error.message });
  }
};

const getAssignmentSubmissions = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Get the assignment to know the class
    const assignment = await Assignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // 2. Get all students in that class
    const students = await User.find({ role: 'Student', course: assignment.class }).select('name email');

    // 3. Get all submissions for this assignment
    const submissions = await Submission.find({ assignmentId: id });

    // 4. Merge data: Create a list of all students with their submission (if any)
    const result = students.map(student => {
      const submission = submissions.find(sub => sub.studentId.toString() === student._id.toString());
      return {
        _id: submission ? submission._id : `missing-${student._id}`, // Generate a temp ID for missing
        studentId: student,
        content: submission ? submission.content : null,
        submissionDate: submission ? submission.submissionDate : null,
        marks: submission ? submission.marks : null,
        feedback: submission ? submission.feedback : null,
        status: submission ? submission.status : 'Missing'
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching submissions', error: error.message });
  }
};

const gradeSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { marks, feedback } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      id,
      { marks, feedback, status: 'Graded' },
      { new: true }
    );
    res.json({ message: 'Submission graded successfully', submission });
  } catch (error) {
    res.status(500).json({ message: 'Error grading submission', error: error.message });
  }
};

module.exports = { addResult, addAttendance, getStudents, getAcademicYears, getNotices, addActivityReport, getBranches, getSubjects, createAssignment, getAssignments, getAssignmentSubmissions, gradeSubmission };
