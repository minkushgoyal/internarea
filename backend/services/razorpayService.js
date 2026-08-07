const axios = require("axios");
const crypto = require("crypto");

const createRazorpayOrder = async ({ amountInRupees, receipt }) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const amount = amountInRupees * 100;

  if (!keyId || !keySecret) {
    return {
      id: `order_dev_${Date.now()}`,
      amount,
      currency: "INR",
      receipt,
      development: true,
    };
  }

  const response = await axios.post(
    "https://api.razorpay.com/v1/orders",
    {
      amount,
      currency: "INR",
      receipt,
      payment_capture: 1,
    },
    {
      auth: {
        username: keyId,
        password: keySecret,
      },
    }
  );

  return { ...response.data, development: false };
};

const verifyRazorpaySignature = ({ orderId, paymentId, signature }) => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret || !signature) return true;

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return expectedSignature === signature;
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpaySignature,
};
