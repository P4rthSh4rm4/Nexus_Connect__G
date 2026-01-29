// backend/src/config/env.js
const path = require("path");
const dotenv = require("dotenv");

function loadEnv() {
  const envPath = path.join(__dirname, "..", "..", ".env");

  const result = dotenv.config({ path: envPath });

  if (result.error) {
    console.warn("No .env file found at", envPath, "- using process defaults");
  }

  // Optionally enforce required vars
  const required = ["JWT_SECRET", "MONGO_URI"];
  required.forEach((key) => {
    if (!process.env[key]) {
      console.warn(`Warning: ${key} is not set in environment variables`);
    }
  });
}

module.exports = { loadEnv };
