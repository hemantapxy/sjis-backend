const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    academicYear: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    subject: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ["present", "absent", "late"],
      required: true
    },
    remarks: {
      type: String
    },
    attendanceType: {
      type: String,
      enum: ["Regular", "Half-yearly", "Final"],
      default: "Regular"
    },
    timing: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Attendance", attendanceSchema);