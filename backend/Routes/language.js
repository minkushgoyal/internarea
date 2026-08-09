const express = require("express");
const router = express.Router();

const LanguagePreference = require("../Model/LanguagePreference");
const VerificationOtp = require("../Model/VerificationOtp");

const { sendEmail } = require("../services/emailService");

const {
  generateOtp,
  hashSecret,
  verifySecret,
} = require("../services/securityService");

const allowedLanguages = ["en", "hi", "es", "pt", "fr", "zh"];

// Save language preference / request OTP for French
router.post("/preference", async (req, res) => {
  const { userId, email, language } = req.body;

  console.log("========== LANGUAGE PREFERENCE ==========");
  console.log("userId:", userId);
  console.log("email:", email);
  console.log("language:", language);
  console.log("=========================================");

  if (!userId || !allowedLanguages.includes(language)) {
    return res.status(400).json({
      error: "Valid userId and language are required",
    });
  }

  try {
    // French requires OTP verification
    if (language === "fr") {
      if (!email) {
        return res.status(400).json({
          error: "Email is required for French language verification",
        });
      }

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

      console.log("French language OTP generated:", otp);

      await sendEmail({
        to: email,
        subject: "InterArea French language OTP",
        text: `Your OTP to switch InterArea to French is: ${otp}`,
      });

      console.log("French language OTP email sent to:", email);

      return res.status(200).json({
        requiresOtp: true,
        message: "OTP sent",
      });
    }

    // Other languages don't require OTP
    const preference = await LanguagePreference.findOneAndUpdate(
      { userId },
      {
        $set: {
          userId,
          email,
          language,
          updatedAt: new Date(),
        },
      },
      {
        upsert: true,
        new: true,
      }
    );

    return res.status(200).json({
      requiresOtp: false,
      preference,
    });
  } catch (error) {
    console.error("LANGUAGE PREFERENCE ERROR:", error);

    return res.status(500).json({
      error: "Failed to save language preference",
    });
  }
});

// Verify French OTP
router.post("/verify", async (req, res) => {
  const { userId, email, language, otp } = req.body;

  console.log("========== LANGUAGE OTP VERIFY ==========");
  console.log("userId:", userId);
  console.log("email:", email);
  console.log("language:", language);
  console.log("otp:", otp);
  console.log("=========================================");

  if (!userId || language !== "fr" || !otp) {
    console.log("Missing required OTP verification data");

    return res.status(400).json({
      error: "userId, French language, and OTP are required",
    });
  }

  try {
    const record = await VerificationOtp.findOne({
      userId,
      purpose: "language",
      target: "fr",
      used: false,
      expiresAt: {
        $gt: new Date(),
      },
    }).sort({
      createdAt: -1,
    });

    console.log("OTP record found:", !!record);

    if (!record) {
      console.log("No valid OTP record found");

      return res.status(400).json({
        error: "Invalid or expired OTP",
      });
    }

    const isValid = verifySecret(
      String(otp).trim(),
      record.otpHash,
      record.otpSalt
    );

    console.log("OTP valid:", isValid);

    if (!isValid) {
      console.log("OTP does not match");

      return res.status(400).json({
        error: "Invalid or expired OTP",
      });
    }

    record.used = true;
    await record.save();

    const preference = await LanguagePreference.findOneAndUpdate(
      { userId },
      {
        $set: {
          userId,
          email,
          language: "fr",
          updatedAt: new Date(),
        },
      },
      {
        upsert: true,
        new: true,
      }
    );

    console.log("French language verified successfully");

    return res.status(200).json({
      preference,
    });
  } catch (error) {
    console.error("LANGUAGE VERIFY ERROR:", error);

    return res.status(500).json({
      error: "Failed to verify language OTP",
    });
  }
});

// Get user's language preference
router.get("/:userId", async (req, res) => {
  try {
    const preference = await LanguagePreference.findOne({
      userId: req.params.userId,
    });

    return res.status(200).json(
      preference || {
        language: "en",
      }
    );
  } catch (error) {
    console.error("LANGUAGE FETCH ERROR:", error);

    return res.status(500).json({
      error: "Failed to fetch language preference",
    });
  }
});

module.exports = router;