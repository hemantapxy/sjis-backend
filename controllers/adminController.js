const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Result = require('../models/Result');
const AcademicYear = require('../models/AcademicYear');
const ActivityReport = require('../models/ActivityReport');
const Notice = require('../models/Notice');
const { calculateRisk } = require('../utils/riskCalculator');

const generateUsername = (name, role) => {
  const baseName = name.toLowerCase().replace(/\s+/g, '');
  return `${baseName}${role === 'Teacher' ? '_t' : '_s'}${Math.floor(Math.random() * 1000)}`;
};

const generatePassword = () => {
  return Math.random().toString(36).slice(-8);
};

const addStudent = async (req, res) => {
  try {
    const { name, email, password, course, year, fee } = req.body;
    const username = generateUsername(name, 'Student');
    const finalPassword = password || generatePassword();
    const user = await User.create({
      name,
      email,
      role: 'Student',
      username,
      password: finalPassword,
      course,
      year,
      fee
    });
    const userData = user.toObject();
    delete userData.password;
    res.json({ message: 'Student created successfully', username, password: finalPassword, ...userData });
  } catch (error) {
    res.status(500).json({ message: 'Error creating student', error: error.message });
  }
};

const addTeacher = async (req, res) => {
  try {
    const { name, email, password, stream, department, assignedClass } = req.body;
    const username = generateUsername(name, 'Teacher');
    const finalPassword = password || generatePassword();
    const user = await User.create({
      name,
      email,
      role: 'Teacher',
      username,
      password: finalPassword,
      stream,
      department,
      assignedClass
    });
    const userData = user.toObject();
    delete userData.password;
    res.json({ message: 'Teacher created successfully', username, password: finalPassword, ...userData });
  } catch (error) {
    res.status(500).json({ message: 'Error creating teacher', error: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'Admin' } }).select('-password').lean();

    // Enrich students with risk data for the registry view
    const activeYear = await AcademicYear.findOne({ isActive: true });

    const enrichedUsers = await Promise.all(users.map(async (user) => {
      if (user.role === 'Student' && activeYear) {
        const attendance = await Attendance.find({
          student: user._id,
          academicYear: activeYear._id
        }).lean();

        const regularAttendance = attendance.filter(a =>
          !a.attendanceType ||
          a.attendanceType === 'Regular' ||
          a.attendanceType.toLowerCase() === 'regular'
        );

        const riskData = calculateRisk(regularAttendance);
        return { ...user, ...riskData };
      }
      return user;
    }));

    res.json(enrichedUsers);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Error fetching users' });
  }
};

const addAcademicYear = async (req, res) => {
  try {
    const { yearName, startDate, endDate } = req.body;
    const AcademicYear = require('../models/AcademicYear');
    const newYear = await AcademicYear.create({
      yearName,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      isActive: true
    });
    res.json({ message: 'Academic year created successfully', academicYear: newYear });
  } catch (error) {
    res.status(500).json({ message: 'Error creating academic year', error: error.message });
  }
};

const getAnalytics = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'Admin' } });
    const students = users.filter(u => u.role === 'Student');

    // Group by year
    const yearData = {};
    students.forEach(student => {
      const year = student.year || 'Unknown';
      if (!yearData[year]) {
        yearData[year] = { count: 0, revenue: 0, students: [] };
      }
      yearData[year].count++;
      yearData[year].revenue += Number(student.fee) || 0;
      yearData[year].students.push({
        _id: student._id,
        name: student.name,
        course: student.course,
        fee: student.fee
      });
    });

    // Convert to sorted array
    const yearStats = Object.keys(yearData)
      .sort()
      .map(year => ({
        year,
        studentCount: yearData[year].count,
        revenue: yearData[year].revenue,
        students: yearData[year].students
      }));

    // Calculate growth (compare each year to previous)
    const growth = yearStats.map((stat, index) => {
      if (index === 0) {
        return { ...stat, growth: null };
      }
      const prevCount = yearStats[index - 1].studentCount;
      const growthPercent = prevCount > 0
        ? (((stat.studentCount - prevCount) / prevCount) * 100).toFixed(1)
        : null;
      return { ...stat, growth: growthPercent };
    });

    // Branch-wise stats (Course for Students)
    const courseStats = {};
    students.forEach(student => {
      const course = student.course || 'Unknown';
      courseStats[course] = (courseStats[course] || 0) + 1;
    });

    // Stream-wise stats (Stream for Teachers)
    const teachers = users.filter(u => u.role === 'Teacher');
    const streamStats = {};
    teachers.forEach(teacher => {
      const stream = teacher.stream || 'Unknown';
      streamStats[stream] = (streamStats[stream] || 0) + 1;
    });

    // Summary stats
    const totalStudents = students.length;
    const totalRevenue = students.reduce((sum, s) => sum + (Number(s.fee) || 0), 0);
    const totalTeachers = teachers.length;

    res.json({
      summary: { totalStudents, totalRevenue, totalTeachers },
      yearWiseStats: growth,
      courseStats,
      streamStats
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics', error: error.message });
  }
};

const addNotice = async (req, res) => {
  try {
    const { title, content, targetAudience } = req.body;
    const Notice = require('../models/Notice');

    const userId = req.user.id;

    const notice = await Notice.create({
      title,
      message: content, // Map content to message for model
      targetAudience: targetAudience.charAt(0).toUpperCase() + targetAudience.slice(1), // Capitalize
      createdBy: userId
    });
    res.status(201).json({ message: 'Notice created successfully', notice });
  } catch (error) {
    console.error('Add Notice Error:', error);
    res.status(500).json({ message: 'Error creating notice', error: error.message });
  }
};

const deleteNotice = async (req, res) => {
  try {
    const Notice = require('../models/Notice');
    await Notice.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notice deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting notice' });
  }
};

const getAllNotices = async (req, res) => {
  try {
    const Notice = require('../models/Notice');
    const notices = await Notice.find().sort({ createdAt: -1 });
    // Map message back to content for frontend if needed, or fix frontend
    const mapped = notices.map(n => ({
      ...n._doc,
      content: n.message
    }));
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notices' });
  }
};

const getStudentAttendance = async (req, res) => {
  try {
    const { studentId, course, academicYear } = req.query;
    let query = {};

    const userQuery = { role: 'Student' };
    if (course && course !== 'All') userQuery.course = course;
    if (studentId) userQuery.username = studentId;

    if (course || studentId) {
      const students = await User.find(userQuery).select('_id');
      if (students.length === 0) return res.json([]);
      query.student = { $in: students.map(s => s._id) };
    }

    if (academicYear && academicYear !== 'All') {
      query.academicYear = academicYear;
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'name')
      .populate('academicYear', 'yearName')
      .sort({ date: -1 })
      .lean();

    const formattedAttendance = attendance.map(a => {
      const formatted = {
        _id: a._id,
        date: a.date,
        status: a.status,
        subject: a.subject,
        remarks: a.remarks,
        studentName: a.student ? a.student.name : 'Unknown Student',
        academicYearName: a.academicYear ? a.academicYear.yearName : 'Unknown Year'
      };
      return formatted;
    });

    res.json(formattedAttendance);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching attendance', error: error.message });
  }
};

const getStudentReports = async (req, res) => {
  try {
    const { studentId, course, academicYear } = req.query;
    let query = {};

    const userQuery = { role: 'Student' };
    if (course && course !== 'All') userQuery.course = course;
    if (studentId) userQuery.username = studentId;

    if (course || studentId) {
      const students = await User.find(userQuery).select('_id');
      if (students.length === 0) return res.json([]);
      query.student = { $in: students.map(s => s._id) };
    }

    if (academicYear && academicYear !== 'All') {
      query.academicYear = academicYear;
    }

    const results = await Result.find(query)
      .populate('student', 'name')
      .populate('academicYear', 'yearName')
      .populate('teacher', 'name')
      .sort({ createdAt: -1 })
      .lean();

    const formattedResults = results.map(r => {
      const formatted = {
        _id: r._id,
        subject: r.subject,
        marks: r.marks,
        totalMarks: r.totalMarks,
        grade: r.grade,
        remarks: r.remarks,
        studentName: r.student ? r.student.name : 'Unknown Student',
        academicYearName: r.academicYear ? r.academicYear.yearName : 'Unknown Year',
        teacherName: r.teacher ? r.teacher.name : 'Unknown Teacher'
      };
      return formatted;
    });

    res.json(formattedResults);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reports', error: error.message });
  }
};

const getAcademicYears = async (req, res) => {
  try {
    const academicYears = await AcademicYear.find();
    res.json(academicYears);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching academic years', error: error.message });
  }
};

const getStudentActivityReports = async (req, res) => {
  try {
    const { studentId, course, academicYear } = req.query;
    const query = {};

    const userQuery = { role: 'Student' };
    if (course && course !== 'All') userQuery.course = course;
    if (studentId) userQuery.username = studentId;

    if (course || studentId) {
      const students = await User.find(userQuery).select('_id');
      if (students.length === 0) return res.json([]);
      query.student = { $in: students.map(s => s._id) };
    }

    if (academicYear && academicYear !== 'All') {
      query.academicYear = academicYear;
    }

    const reports = await ActivityReport.find(query)
      .populate('student', 'name username')
      .populate('teacher', 'name')
      .populate('academicYear', 'yearName');

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching activity reports', error: error.message });
  }
};

const getAtRiskStudents = async (req, res) => {
  try {
    const { course, academicYear, studentId } = req.query;
    const filterYear = academicYear || (await AcademicYear.findOne({ isActive: true }))?._id;

    if (!filterYear) {
      return res.json([]);
    }

    const userQuery = { role: 'Student' };
    if (course && course !== 'All') userQuery.course = course;
    if (studentId) userQuery.username = studentId;

    const students = await User.find(userQuery).select('name username course year').lean();
    const atRiskStudents = [];

    const activeYear = await AcademicYear.findById(filterYear);
    if (!activeYear) return res.json([]);

    for (const student of students) {
      const attendance = await Attendance.find({
        student: student._id,
        academicYear: filterYear
      }).lean();

      if (attendance.length === 0) continue;

      const regularAttendance = attendance.filter(a =>
        !a.attendanceType ||
        a.attendanceType === 'Regular' ||
        a.attendanceType.toLowerCase() === 'regular'
      );

      if (regularAttendance.length === 0) continue;

      const riskData = calculateRisk(regularAttendance);

      if (riskData.isAtRisk) {
        atRiskStudents.push({
          ...student,
          ...riskData
        });
      }
    }

    res.json(atRiskStudents);
  } catch (error) {
    console.error('Error fetching at-risk students:', error);
    res.status(500).json({ message: 'Error fetching at-risk students', error: error.message });
  }
};

module.exports = { addStudent, addTeacher, getAllUsers, addAcademicYear, getAnalytics, addNotice, deleteNotice, getAllNotices, getStudentAttendance, getStudentReports, getAcademicYears, getStudentActivityReports, getAtRiskStudents };
