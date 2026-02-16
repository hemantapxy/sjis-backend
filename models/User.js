const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    username: {
      type: String,
      unique: true,
      sparse: true
    },
    email: {
      type: String,
      unique: true,
      sparse: true
    },
    password: {
      type: String,
      required: true,
      select: false // 🔒 hide password by default
    },
    role: {
      type: String,
      enum: ["Admin", "Teacher", "Student", "Parent"],
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    // Student specific
    course: String,
    year: String,
    fee: Number,
    // Teacher specific
    stream: String, // Kept for backward compatibility or broad category
    department: String, // e.g., "Science", "English"
    assignedClass: String, // e.g., "10", "5"
    profilePicture: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);


// 🔐 Hash password before save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});


// 🔑 Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);