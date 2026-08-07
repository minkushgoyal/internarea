const express = require("express");
const router = express.Router();
const LanguagePreference = require("../Model/LanguagePreference");
const VerificationOtp = require("../Model/VerificationOtp");
const { sendEmail } = require("../services/emailService");
const { generateOtp, hashSecret, verifySecret } = require("../services/securityService");

const allowedLanguages = ["en", "hi", "es", "pt", "fr", "zh"];

router.post("/preference", async (req, res) => {
  const { userId, email, language } = req.body;

  if (!userId || !allowedLanguages.includes(language)) {
    return res.status(400).json({ error: "Valid userId and language are required" });
  }

  if (language === "fr") {
    const otp = generateOtp();
    const { hash, salt } = hashSecret(otp);

    await VerificationOtp.create({
      userId,
      email,
      purpose: "language",
      target: "fr",
      otpHash: hash,
      otpSalt: salt,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendEmail({
      to: email,
      subject: "InterArea French language OTP",
      text: `Your OTP to switch InterArea to French is: ${otp}`,
    });

    return res.status(200).json({ requiresOtp: true, message: "OTP sent" });
  }

  const preference = await LanguagePreference.findOneAndUpdate(
    { userId },
    { $set: { userId, email, language, updatedAt: new Date() } },
    { upsert: true, new: true }
  );

  res.status(200).json({ requiresOtp: false, preference });
});

router.post("/verify", async (req, res) => {
  const { userId, email, language, otp } = req.body;

  if (!userId || language !== "fr" || !otp) {
    return res.status(400).json({ error: "userId, French language, and OTP are required" });
  }

  const record = await VerificationOtp.findOne({
    userId,
    purpose: "language",
    target: "fr",
    used: false,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!record || !verifySecret(otp, record.otpHash, record.otpSalt)) {
    return res.status(400).json({ error: "Invalid or expired OTP" });
  }

  record.used = true;
  await record.save();

  const preference = await LanguagePreference.findOneAndUpdate(
    { userId },
    { $set: { userId, email, language, updatedAt: new Date() } },
    { upsert: true, new: true }
  );

  res.status(200).json({ preference });
});

router.get("/:userId", async (req, res) => {
  try {
    const preference = await LanguagePreference.findOne({ userId: req.params.userId });
    res.status(200).json(preference || { language: "en" });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch language preference" });
  }
});

module.exports = router;
