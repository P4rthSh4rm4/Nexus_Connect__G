// backend/src/utils/validators.js

// Basic email regex (not perfect, but fine for most cases)
const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Strong password: min 6 chars, at least 1 letter and 1 number
const PASSWORD_REGEX =
  /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-={}[\]|:;"'<>,.?/]{6,}$/;

exports.isValidEmail = email => {
  if (typeof email !== "string") return false;
  return EMAIL_REGEX.test(email.trim());
};

exports.isStrongPassword = password => {
  if (typeof password !== "string") return false;
  return PASSWORD_REGEX.test(password);
};

exports.isNonEmptyString = (value, maxLength) => {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (maxLength && trimmed.length > maxLength) return false;
  return true;
};

exports.isPositiveNumber = value => {
  const num = Number(value);
  return Number.isFinite(num) && num > 0;
};

exports.isValidObjectId = id => {
  // Mongoose-style ObjectId check without importing mongoose
  return typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);
};
