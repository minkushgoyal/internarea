const express = require("express");
const router = express.Router();
const LoginHistory = require("../Model/LoginHistory");
const PasswordReset = require("../Model/PasswordReset");
const UserAccount = require("../Model/UserAccount");
const VerificationOtp = require("../Model/VerificationOtp");
const { sendEmail } = require("../services/emailService");
const {
  generateLettersOnlyPassword,
  generateOtp,
  hashSecret,
  verifySecret,
} = require("../services/securityService");
const { getStartOfToday, isWithinIstWindow } = require("../services/timeService");

const getIpAddress = (req) =>
  String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || req.ip || "")
    .split(",")[0]
    .trim();

const isEmail = (identifier) => /\S+@\S+\.\S+/.test(identifier);

router.post("/forgot-password", async (req, res) => {
  const identifier = String(req.body.emailOrPhone || "").trim().toLowerCase();

  if (!identifier) {
    return res.status(400).json({ error: "Email or phone is required" });
  }

  try {
    const resetToday = await PasswordReset.findOne({
      identifier,
      createdAt: { $gte: getStartOfToday() },
    });

    if (resetToday) {
      return res.status(429).json({ error: "Only one reset request is allowed per day" });
    }

    const generatedPassword = generateLettersOnlyPassword(10);
    const { hash, salt } = hashSecret(generatedPassword);
    const query = isEmail(identifier) ? { email: identifier } : { phone: identifier };

    await UserAccount.findOneAndUpdate(
      query,
      {
        $set: {
          ...query,
          passwordHash: hash,
          passwordSalt: salt,
        },
      },
      { upsert: true, new: true }
    );

    await PasswordReset.create({ identifier });
    await sendEmail({
      to: isEmail(identifier) ? identifier : "",
      subject: "InterArea password reset",
      text: `Your temporary InterArea password is: ${generatedPassword}`,
    });

    res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to reset password" });
  }
});

router.post("/login/start", async (req, res) => {
  const { userId, email, browser, operatingSystem, device } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  if (String(device).toLowerCase() === "mobile" && !isWithinIstWindow(10, 13)) {
    return res.status(403).json({ error: "Mobile login is allowed only between 10 AM and 1 PM" });
  }

  try {
    if (String(browser).toLowerCase().includes("chrome")) {
      const otp = generateOtp();
      const { hash, salt } = hashSecret(otp);

      await VerificationOtp.create({
        userId,
        email,
        purpose: "login",
        otpHash: hash,
        otpSalt: salt,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });

      await sendEmail({
        to: email,
        subject: "InterArea Chrome login OTP",
        text: `Your InterArea login OTP is: ${otp}`,
      });

      return res.status(200).json({ requiresOtp: true, message: "OTP sent" });
    }

    const history = await LoginHistory.create({
      userId,
      email,
      browser,
      operatingSystem,
      device,
      ipAddress: getIpAddress(req),
    });

    res.status(201).json({ requiresOtp: false, history });
  } catch (error) {
    res.status(500).json({ error: "Failed to track login" });
  }
});

router.post("/login/verify", async (req, res) => {
  const { userId, email, browser, operatingSystem, device, otp } = req.body;

  if (!userId || !otp) {
    return res.status(400).json({ error: "userId and OTP are required" });
  }

  try {
    const record = await VerificationOtp.findOne({
      userId,
      purpose: "login",
      used: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!record || !verifySecret(otp, record.otpHash, record.otpSalt)) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    record.used = true;
    await record.save();

    const history = await LoginHistory.create({
      userId,
      email,
      browser,
      operatingSystem,
      device,
      ipAddress: getIpAddress(req),
    });

    res.status(201).json({ verified: true, history });
  } catch (error) {
    res.status(500).json({ error: "Failed to verify login" });
  }
});

router.get("/login-history/:userId", async (req, res) => {
  try {
    const history = await LoginHistory.find({ userId: req.params.userId }).sort({
      loginTime: -1,
    });
    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch login history" });
  }
});

module.exports = router;
