const express = require("express");
const router = express.Router();
const Application = require("../Model/Application");
const Resume = require("../Model/Resume");

router.post("/", async (req, res) => {
  try {
    const userId = req.body.user?.uid || req.body.user?.email;
    let resume = req.body.resume;

    if (!resume && userId) {
      const activeResume = await Resume.findOne({ userId, isActive: true }).sort({
        createdAt: -1,
      });
      if (activeResume) {
        resume = {
          resumeId: activeResume._id,
          pdfDataUrl: activeResume.pdfDataUrl,
          fullName: activeResume.fullName,
        };
      }
    }

    const data = await Application.create({ ...req.body, resume });
    res.status(201).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
router.get("/", async (req, res) => {
  try {
    const data = await Application.find().sort({ createdAt: -1 });
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch applications" });
  }
});
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const data = await Application.findById(id);
    if (!data) {
      return res.status(404).json({ error: "Application not found" });
    }
    res.status(200).json(data);
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ error: status === 400 ? "Invalid application ID" : "Failed to fetch application" });
  }
});
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { action } = req.body;
  let status;
  if (action === "accepted") {
    status = "accepted";
  } else if (action === "rejected") {
    status = "rejected";
  } else {
    return res.status(400).json({ error: "Invalid action" });
  }
  try {
    const updateapplication = await Application.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    );
    if (!updateapplication) {
      res.status(404).json({ error: "Not able to update the application" });
      return;
    }
    res.status(200).json({ success: true, data: updateapplication });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ error: status === 400 ? "Invalid application ID" : "Failed to update application" });
  }
});
module.exports = router;
