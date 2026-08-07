const axios = require("axios");

const sendEmail = async ({ to, subject, text }) => {
  if (process.env.EMAIL_WEBHOOK_URL) {
    await axios.post(process.env.EMAIL_WEBHOOK_URL, { to, subject, text });
    return { delivered: true, mode: "webhook" };
  }

  console.log("Email service not configured. Console email fallback:");
  console.log(`To: ${to || "not provided"}`);
  console.log(`Subject: ${subject}`);
  console.log(text);
  return { delivered: false, mode: "console" };
};

module.exports = { sendEmail };
