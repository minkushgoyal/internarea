const express = require("express");
const router = express.Router();
const Internship = require("../Model/Internship");

router.post("/", async (req, res) => {
  try {
    const data = await Internship.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
router.get("/", async (req, res) => {
  try {
    const data = await Internship.find().sort({ createdAt: -1 });
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch internships" });
  }
});
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const data = await Internship.findById(id);
    if (!data) {
      return res.status(404).json({ error: "Internship not found" });
    }
    res.status(200).json(data);
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ error: status === 400 ? "Invalid internship ID" : "Failed to fetch internship" });
  }
});
module.exports = router;
