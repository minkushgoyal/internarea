const crypto = require("crypto");

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

const generateLettersOnlyPassword = (length = 10) => {
  let password = "";
  for (let index = 0; index < length; index += 1) {
    password += letters[crypto.randomInt(0, letters.length)];
  }
  return password;
};

const generateOtp = () => String(crypto.randomInt(100000, 999999));

const hashSecret = (secret) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(secret, salt, 100000, 64, "sha512").toString("hex");
  return { hash, salt };
};

const verifySecret = (secret, hash, salt) => {
  const candidate = crypto.pbkdf2Sync(secret, salt, 100000, 64, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(hash, "hex"));
};

module.exports = {
  generateLettersOnlyPassword,
  generateOtp,
  hashSecret,
  verifySecret,
};
