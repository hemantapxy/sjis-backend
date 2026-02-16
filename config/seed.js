const User = require("../models/User");
const AcademicYear = require("../models/AcademicYear");

const seedData = async () => {
  try {
    /* =========================
     🔹 Create Default Admin
  ========================== */
    const adminExists = await User.findOne({ role: "Admin" });

    if (!adminExists) {
      await User.create({
        name: "Administrator",
        username: "admin",
        email: "admin@school.com",
        password: "admin123", // auto-hashed by User model
        role: "Admin"
      });

      console.log("✅ Default admin account created");
    } else {
      console.log("ℹ️ Admin already exists");
    }

    /* =========================
     🔹 Seed Academic Years
  ========================== */
    const yearCount = await AcademicYear.countDocuments();

    if (yearCount === 0) {
      await AcademicYear.insertMany([
        {
          yearName: "2023-2024",
          startDate: new Date("2023-09-01"),
          endDate: new Date("2024-06-30"),
          isActive: false
        },
        {
          yearName: "2024-2025",
          startDate: new Date("2024-09-01"),
          endDate: new Date("2025-06-30"),
          isActive: true
        }
      ]);

      console.log("✅ Default academic years created");
    } else {
      console.log("ℹ️ Academic years already exist");
    }

  } catch (error) {
    console.error("❌ Seeding error:", error.message);
  }
};

module.exports = seedData;