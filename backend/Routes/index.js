const express = require("express");
const router = express.Router();
const admin = require("./admin");
const intern = require("./internship");
const job = require("./job");
const application = require("./application");
const publicRoutes = require("./public");
const auth = require("./auth");
const subscription = require("./subscription");
const resume = require("./resume");
const language = require("./language");

router.use("/admin", admin);
router.use("/internship", intern);
console.log("Internship Routes Loaded");
router.use("/job", job);
console.log("Job Routes Loaded");
router.use("/application", application);
console.log("Application Routes Loaded");
router.use("/public", publicRoutes);
console.log("Public Space Routes Loaded");
router.use("/auth", auth);
router.use("/subscriptions", subscription);
router.use("/resume", resume);
router.use("/language", language);

module.exports = router;
