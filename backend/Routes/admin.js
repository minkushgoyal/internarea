const express = require("express");
const router = express.Router();
const adminuser = "admin";
const adminpass = "admin";

router.post("/adminlogin", (req, res) => {
  const { username, password } = req.body;
  if (username === adminuser && password === adminpass) {
    res.status(200).json({ success: true, message: "Admin authenticated" });
  } else {
    res.status(401).json({ success: false, error: "Unauthorized" });
  }
});
module.exports = router;
