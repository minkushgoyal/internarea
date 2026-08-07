const express = require("express");
const router = express.Router();
const Payment = require("../Model/Payment");
const Subscription = require("../Model/Subscription");
const UserAccount = require("../Model/UserAccount");
const { sendEmail } = require("../services/emailService");
const {
  createRazorpayOrder,
  verifyRazorpaySignature,
} = require("../services/razorpayService");
const { isWithinIstWindow } = require("../services/timeService");

const plans = {
  free: { name: "Free", price: 0, internshipLimit: 1 },
  bronze: { name: "Bronze", price: 100, internshipLimit: 3 },
  silver: { name: "Silver", price: 300, internshipLimit: 5 },
  gold: { name: "Gold", price: 1000, internshipLimit: -1 },
};

const getExpiry = () => {
  const expiry = new Date();
  expiry.setMonth(expiry.getMonth() + 1);
  return expiry;
};

router.get("/plans", (req, res) => {
  res.status(200).json(plans);
});

router.post("/order", async (req, res) => {
  const { userId, plan } = req.body;
  const selectedPlan = plans[plan];

  if (!userId || !selectedPlan) {
    return res.status(400).json({ error: "Valid userId and plan are required" });
  }

  if (selectedPlan.price > 0 && !isWithinIstWindow(10, 11)) {
    return res.status(403).json({ error: "Payments are allowed only between 10:00 AM IST and 11:00 AM IST" });
  }

  try {
    if (selectedPlan.price === 0) {
      return res.status(200).json({
        order: {
          id: `order_free_${Date.now()}`,
          amount: 0,
          currency: "INR",
          receipt: `subscription_${userId}_${Date.now()}`,
          development: true,
        },
        plan: selectedPlan,
      });
    }

    const order = await createRazorpayOrder({
      amountInRupees: selectedPlan.price,
      receipt: `subscription_${userId}_${Date.now()}`,
    });
    res.status(200).json({ order, plan: selectedPlan });
  } catch (error) {
    res.status(500).json({ error: "Failed to create Razorpay order" });
  }
});

router.post("/verify", async (req, res) => {
  const {
    userId,
    email,
    plan,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;
  const selectedPlan = plans[plan];

  if (!userId || !selectedPlan) {
    return res.status(400).json({ error: "Valid userId and plan are required" });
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
      feature: "subscription",
      plan,
      amount: selectedPlan.price,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    const subscription = await Subscription.create({
      userId,
      plan,
      price: selectedPlan.price,
      internshipLimit: selectedPlan.internshipLimit,
      expiresAt: getExpiry(),
      paymentId: payment._id,
    });

    await UserAccount.findOneAndUpdate(
      { email: email || userId },
      {
        $set: {
          email: email || undefined,
          activeSubscription: subscription._id,
        },
      },
      { upsert: true }
    );

    await sendEmail({
      to: email,
      subject: "InterArea subscription invoice",
      text: `Invoice: ${selectedPlan.name} plan purchased for ₹${selectedPlan.price}. Payment ID: ${razorpay_payment_id || payment._id}.`,
    });

    res.status(201).json({ payment, subscription });
  } catch (error) {
    res.status(500).json({ error: "Failed to save subscription" });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      userId: req.params.userId,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    res.status(200).json(subscription || null);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subscription" });
  }
});

router.get("/:userId/limits", async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      userId: req.params.userId,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    const plan = subscription ? plans[subscription.plan] : plans.free;
    res.status(200).json({
      plan: subscription?.plan || "free",
      internshipLimit: plan.internshipLimit,
      unlimited: plan.internshipLimit === -1,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch limits" });
  }
});

module.exports = router;
