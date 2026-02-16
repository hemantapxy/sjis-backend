/**
 * Centralized utility to calculate attendance risk
 * 
 * Criteria for High Risk:
 * 1. Attendance percentage below 75%
 * 2. Consecutive absences of 3 or more sessions
 */

const calculateRisk = (attendance) => {
    if (!attendance || attendance.length === 0) {
        return {
            isAtRisk: false,
            attendancePercentage: 0,
            maxConsecutiveAbsences: 0,
            riskReasons: []
        };
    }

    const totalSessions = attendance.length;
    const presentSessions = attendance.filter(a => a.status === 'present').length;
    const attendancePercentage = (presentSessions / totalSessions) * 100;

    // Check for continuous absences
    let maxConsecutiveAbsences = 0;
    let currentConsecutiveAbsences = 0;

    // Sort attendance by date to ensure consecutive check is accurate
    const sortedAttendance = [...attendance].sort((a, b) => new Date(a.date) - new Date(b.date));

    sortedAttendance.forEach(a => {
        if (a.status === 'absent') {
            currentConsecutiveAbsences++;
            if (currentConsecutiveAbsences > maxConsecutiveAbsences) {
                maxConsecutiveAbsences = currentConsecutiveAbsences;
            }
        } else {
            currentConsecutiveAbsences = 0;
        }
    });

    const isLowAttendance = attendancePercentage < 75;
    const isContinuousAbsence = maxConsecutiveAbsences >= 3;

    return {
        isAtRisk: isLowAttendance || isContinuousAbsence,
        attendancePercentage: attendancePercentage.toFixed(1),
        maxConsecutiveAbsences,
        riskReasons: [
            isLowAttendance ? 'Low Attendance (<75%)' : null,
            isContinuousAbsence ? `${maxConsecutiveAbsences} Continuous Absences` : null
        ].filter(Boolean)
    };
};

module.exports = { calculateRisk };
