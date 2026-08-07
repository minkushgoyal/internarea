const express = require("express");
const router = express.Router();
const Payment = require("../Model/Payment");
const Resume = require("../Model/Resume");
const UserAccount = require("../Model/UserAccount");
const VerificationOtp = require("../Model/VerificationOtp");
const { sendEmail } = require("../services/emailService");
const { createResumePdfDataUrl } = require("../services/pdfService");
const {
  createRazorpayOrder,
  verifyRazorpaySignature,
} = require("../services/razorpayService");
const { generateOtp, hashSecret, verifySecret } = require("../services/securityService");

router.post("/request-otp", async (req, res) => {
  const { userId, email } = req.body;

  if (!userId || !email) {
    return res.status(400).json({ error: "userId and email are required" });
  }

  try {
    const otp = generateOtp();
    const { hash, salt } = hashSecret(otp);

    await VerificationOtp.create({
      userId,
      email,
      purpose: "resume",
      otpHash: hash,
      otpSalt: salt,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendEmail({
      to: email,
      subject: "InterArea resume builder OTP",
      text: `Your resume builder OTP is: ${otp}`,
    });

    res.status(200).json({ message: "OTP sent" });
  } catch (error) {
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

router.post("/verify-otp", async (req, res) => {
  const { userId, otp } = req.body;

  if (!userId || !otp) {
    return res.status(400).json({ error: "userId and OTP are required" });
  }

  try {
    const record = await VerificationOtp.findOne({
      userId,
      purpose: "resume",
      used: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!record || !verifySecret(otp, record.otpHash, record.otpSalt)) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    record.used = true;
    await record.save();
    res.status(200).json({ verified: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to verify OTP" });
  }
});

router.post("/order", async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    const order = await createRazorpayOrder({
      amountInRupees: 50,
      receipt: `resume_${userId}_${Date.now()}`,
    });
    res.status(200).json({ order, amount: 50 });
  } catch (error) {
    res.status(500).json({ error: "Failed to create Razorpay order" });
  }
});

router.post("/generate", async (req, res) => {
  const {
    userId,
    email,
    formData,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;

  if (!userId || !formData) {
    return res.status(400).json({ error: "userId and resume form data are required" });
  }

  if (
    !verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    })
  ) {
    return res.status(400).json({ error: "Invalid Razorpay signature" });
  }

  try {
    const payment = await Payment.create({
      userId,
      feature: "resume",
      amount: 50,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    await Resume.updateMany({ userId }, { $set: { isActive: false } });
    const pdfDataUrl = createResumePdfDataUrl(formData);
    const resume = await Resume.create({
      userId,
      email,
      ...formData,
      pdfDataUrl,
      paymentId: payment._id,
      isActive: true,
    });

    await UserAccount.findOneAndUpdate(
      { email: email || userId },
      {
        $set: {
          email: email || undefined,
          activeResume: resume._id,
        },
      },
      { upsert: true }
    );

    res.status(201).json({ resume, payment });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate resume" });
  }
});

router.get("/active/:userId", async (req, res) => {
  try {
    const resume = await Resume.findOne({
      userId: req.params.userId,
      isActive: true,
    }).sort({ createdAt: -1 });

    res.status(200).json(resume || null);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch active resume" });
  }
});

module.exports = router;
