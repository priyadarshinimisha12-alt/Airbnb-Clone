import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const seedAdmin = async () => {
  const adminName = process.env.ADMIN_NAME?.trim();
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminName || !adminEmail || !adminPassword) {
    console.error(
      "Missing required environment variables: ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set."
    );
    process.exit(1);
  }

  if (adminPassword.length < 6) {
    console.error("ADMIN_PASSWORD must be at least 6 characters long.");
    process.exit(1);
  }

  try {
    await connectDB();

    const existingUser = await User.findOne({ email: adminEmail });

    if (existingUser) {
      if (existingUser.role === "admin") {
        console.log("Admin account already exists for configured email. Skipping creation.");
        await mongoose.disconnect();
        process.exit(0);
      }

      console.error(
        "A non-admin account already exists for the configured ADMIN_EMAIL. Refusing to auto-promote."
      );
      await mongoose.disconnect();
      process.exit(1);
    }

    await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: "admin",
      isActive: true,
    });

    console.log("Admin account seeded successfully.");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding admin account:", error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

seedAdmin();
