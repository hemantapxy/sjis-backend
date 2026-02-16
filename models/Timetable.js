const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema(
  {
    branch: {
      type: String,
      required: true
    },
    semester: {
      type: String,
      required: true
    },
    academicYear: {
      type: String,
      required: true
    },
    day: {
      type: String,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      required: true
    },
    timeSlot: {
      type: String,
      required: true
    },
    subject: {
      type: String,
      required: true
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    teacherName: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

timetableSchema.statics.findByBranch = function (branch) {
  return this.find({ branch });
};

timetableSchema.statics.findByTeacher = function (teacherId) {
  return this.find({ teacherId });
};

module.exports = mongoose.model("Timetable", timetableSchema);