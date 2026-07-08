const mongoose = require("mongoose");
require("dotenv").config();

const database = process.env.DATABASE_URL;

mongoose.set("bufferCommands", false);

module.exports.connect = async () => {
  try {
    if (!database) {
      throw new Error("DATABASE_URL is not configured");
    }

    await mongoose.connect(database, {
      serverSelectionTimeoutMS: 10000,
      family: 4,
    });

    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    throw error;
  }
};