/**
 * Benchmark standards for subjects (percentages)
 */
const SUBJECT_BENCHMARKS = {
    // General subjects
    "English": 75,
    "Mathematics": 80,
    "EVS": 70,
    "Hindi": 65,
    "Arts": 60,
    "Music": 60,
    "Science": 75,
    "Social Studies": 70,
    "Computer": 80,
    "Social Science": 70,
    "Sanskrit": 65,
    "IT": 80,

    // Science stream
    "Physics": 75,
    "Chemistry": 75,
    "Biology": 75,
    "Computer Science": 80,

    // Commerce stream
    "Accountancy": 80,
    "Business Studies": 75,
    "Economics": 75,
    "Physical Education": 70,

    // Arts stream
    "History": 70,
    "Political Science": 70,
    "Geography": 70,
    "Psychology": 75,

    // Fallback
    "Default": 70
};

/**
 * Get benchmark percentage for a subject
 * @param {string} subject 
 * @returns {number} percentage
 */
const getBenchmarkPercentage = (subject) => {
    return SUBJECT_BENCHMARKS[subject] || SUBJECT_BENCHMARKS["Default"];
};

/**
 * Get benchmark marks for a specific total marks
 * @param {string} subject 
 * @param {number} totalMarks 
 * @returns {number} benchmark marks
 */
const getBenchmarkValue = (subject, totalMarks) => {
    const percentage = getBenchmarkPercentage(subject);
    return (percentage / 100) * totalMarks;
};

module.exports = {
    getBenchmarkPercentage,
    getBenchmarkValue,
    SUBJECT_BENCHMARKS
};
